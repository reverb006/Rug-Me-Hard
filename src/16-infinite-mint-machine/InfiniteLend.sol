// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {MintToken} from "./MintToken.sol";

/// @title InfiniteLend
/// @notice Single-asset leveraged lending market featuring self-collateralized eToken/dToken minting,
///         protocol reserve donations, and reverse Dutch-auction soft liquidations.
contract InfiniteLend {
    uint256 public constant WAD = 1e18;
    uint256 public constant BPS = 10_000;
    uint256 public constant COLLATERAL_FACTOR = 9_600; // 96%
    uint256 public constant BORROW_FACTOR = 9_800; // 98%
    uint256 public constant MAX_DISCOUNT = 0.2e18; // 20%
    uint256 public constant TARGET_HEALTH = 1.25e18; // 1.25x

    MintToken public immutable token;

    uint256 public totalCash;
    uint256 public totalEShares;
    uint256 public totalDebt;
    uint256 public reserveBalance;

    mapping(address => uint256) public eBalance;
    mapping(address => uint256) public dBalance;

    event Deposited(address indexed account, uint256 assets, uint256 shares);
    event Withdrawn(address indexed account, uint256 assets, uint256 shares);
    event Minted(address indexed account, uint256 amount, uint256 shares);
    event Burned(address indexed account, uint256 amount, uint256 shares);
    event Borrowed(address indexed account, uint256 amount);
    event Repaid(address indexed account, uint256 amount);
    event DonatedToReserves(address indexed account, uint256 shares);
    event Liquidated(
        address indexed liquidator,
        address indexed violator,
        uint256 repayAmount,
        uint256 seizeShares,
        uint256 discount
    );

    error ZeroAmount();
    error InsufficientBalance();
    error InsufficientLiquidity();
    error AccountUnhealthy();
    error AccountHealthy();
    error SelfLiquidation();
    error InvalidRepayAmount();
    error InsufficientCollateral();
    error OverLiquidation();

    constructor(MintToken _token) {
        token = _token;
    }

    function totalPoolAssets() public view returns (uint256) {
        return totalCash + totalDebt;
    }

    function convertToShares(uint256 assets) public view returns (uint256) {
        uint256 supply = totalEShares;
        uint256 poolAssets = totalPoolAssets();
        if (supply == 0 || poolAssets == 0) return assets;
        return (assets * supply) / poolAssets;
    }

    function convertToAssets(uint256 shares) public view returns (uint256) {
        uint256 supply = totalEShares;
        uint256 poolAssets = totalPoolAssets();
        if (supply == 0 || poolAssets == 0) return shares;
        return (shares * poolAssets) / supply;
    }

    function healthFactor(address account) public view returns (uint256) {
        uint256 debt = dBalance[account];
        if (debt == 0) return type(uint256).max;

        uint256 collateralAssets = convertToAssets(eBalance[account]);
        uint256 riskAdjustedCollateral = (collateralAssets * COLLATERAL_FACTOR) / BPS;
        uint256 riskAdjustedLiability = (debt * BPS + BORROW_FACTOR - 1) / BORROW_FACTOR;

        return (riskAdjustedCollateral * WAD) / riskAdjustedLiability;
    }

    function deposit(uint256 assets) external returns (uint256 shares) {
        if (assets == 0) revert ZeroAmount();

        shares = convertToShares(assets);
        if (shares == 0) revert ZeroAmount();

        token.transferFrom(msg.sender, address(this), assets);
        totalCash += assets;
        eBalance[msg.sender] += shares;
        totalEShares += shares;

        emit Deposited(msg.sender, assets, shares);
    }

    function withdraw(uint256 assets) external returns (uint256 shares) {
        if (assets == 0) revert ZeroAmount();
        if (totalCash < assets) revert InsufficientLiquidity();

        uint256 poolAssets = totalPoolAssets();
        shares = (assets * totalEShares + poolAssets - 1) / poolAssets;
        if (eBalance[msg.sender] < shares) revert InsufficientBalance();

        eBalance[msg.sender] -= shares;
        totalEShares -= shares;
        totalCash -= assets;

        _checkHealth(msg.sender);

        token.transfer(msg.sender, assets);
        emit Withdrawn(msg.sender, assets, shares);
    }

    function mint(uint256 amount) external returns (uint256 shares) {
        if (amount == 0) revert ZeroAmount();

        shares = convertToShares(amount);
        if (shares == 0) revert ZeroAmount();

        eBalance[msg.sender] += shares;
        totalEShares += shares;
        dBalance[msg.sender] += amount;
        totalDebt += amount;

        _checkHealth(msg.sender);

        emit Minted(msg.sender, amount, shares);
    }

    function burn(uint256 amount) external returns (uint256 shares) {
        if (amount == 0) revert ZeroAmount();
        if (dBalance[msg.sender] < amount) revert InsufficientBalance();

        uint256 poolAssets = totalPoolAssets();
        shares = (amount * totalEShares + poolAssets - 1) / poolAssets;
        if (eBalance[msg.sender] < shares) revert InsufficientBalance();

        eBalance[msg.sender] -= shares;
        totalEShares -= shares;
        dBalance[msg.sender] -= amount;
        totalDebt -= amount;

        _checkHealth(msg.sender);

        emit Burned(msg.sender, amount, shares);
    }

    function borrow(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        if (totalCash < amount) revert InsufficientLiquidity();

        dBalance[msg.sender] += amount;
        totalDebt += amount;
        totalCash -= amount;

        _checkHealth(msg.sender);

        token.transfer(msg.sender, amount);
        emit Borrowed(msg.sender, amount);
    }

    function repay(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();

        uint256 debt = dBalance[msg.sender];
        uint256 payAmount = amount > debt ? debt : amount;
        if (payAmount == 0) revert ZeroAmount();

        token.transferFrom(msg.sender, address(this), payAmount);
        totalCash += payAmount;
        dBalance[msg.sender] -= payAmount;
        totalDebt -= payAmount;

        emit Repaid(msg.sender, payAmount);
    }

    function donateToReserves(uint256 shares) external {
        if (shares == 0) revert ZeroAmount();
        if (eBalance[msg.sender] < shares) revert InsufficientBalance();

        eBalance[msg.sender] -= shares;
        reserveBalance += shares;

        emit DonatedToReserves(msg.sender, shares);
    }

    function liquidate(address violator, uint256 repayAmount) external returns (uint256 seizeShares) {
        if (msg.sender == violator) revert SelfLiquidation();
        if (repayAmount == 0 || repayAmount > dBalance[violator]) revert InvalidRepayAmount();

        uint256 hf = healthFactor(violator);
        if (hf >= WAD) revert AccountHealthy();

        uint256 rawDiscount = WAD - hf;
        uint256 discount = rawDiscount > MAX_DISCOUNT ? MAX_DISCOUNT : rawDiscount;

        uint256 seizeAssets = (repayAmount * WAD) / (WAD - discount);
        seizeShares = convertToShares(seizeAssets);
        if (seizeShares > eBalance[violator]) revert InsufficientCollateral();

        dBalance[violator] -= repayAmount;
        dBalance[msg.sender] += repayAmount;

        eBalance[violator] -= seizeShares;
        eBalance[msg.sender] += seizeShares;

        if (eBalance[violator] > 0 && dBalance[violator] > 0 && healthFactor(violator) > TARGET_HEALTH) {
            revert OverLiquidation();
        }

        _checkHealth(msg.sender);

        emit Liquidated(msg.sender, violator, repayAmount, seizeShares, discount);
    }

    function _checkHealth(address account) internal view {
        if (healthFactor(account) < WAD) revert AccountUnhealthy();
    }
}
