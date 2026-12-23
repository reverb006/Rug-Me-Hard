// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20Token} from "./ERC20Token.sol";
import {PaperSwapPool} from "./PaperSwapPool.sol";

/**
 * @title PaperHandsLend
 * @notice Overcollateralized rUSDC lending market backed by PAPER tokens.
 *         Prices PAPER collateral using the live reserves of PaperSwapPool.
 */
contract PaperHandsLend {
    uint256 public constant MAX_LTV_BPS = 7_500; // 75% loan-to-value
    uint256 public constant BPS_DENOMINATOR = 10_000;
    uint256 public constant PRECISION = 1e18;

    ERC20Token public immutable paper;
    ERC20Token public immutable usdc;
    PaperSwapPool public immutable oraclePool;

    mapping(address => uint256) public collateral;
    mapping(address => uint256) public debt;

    event CollateralDeposited(address indexed user, uint256 amount);
    event CollateralWithdrawn(address indexed user, uint256 amount);
    event Borrowed(address indexed user, uint256 amount);
    event Repaid(address indexed user, uint256 amount);

    error ZeroAmount();
    error InsufficientCollateral();
    error InsufficientLendingLiquidity();
    error EmptyOraclePool();
    error RepayExceedsDebt();

    constructor(ERC20Token _paper, ERC20Token _usdc, PaperSwapPool _oraclePool) {
        paper = _paper;
        usdc = _usdc;
        oraclePool = _oraclePool;
    }

    /**
     * @notice Returns the spot price of 1 PAPER denominated in rUSDC (18 decimals).
     */
    function getPaperPrice() public view returns (uint256) {
        (uint256 reservePaper, uint256 reserveUsdc) = oraclePool.getReserves();
        if (reservePaper == 0 || reserveUsdc == 0) revert EmptyOraclePool();

        return (reserveUsdc * PRECISION) / reservePaper;
    }

    function getCollateralValue(address user) public view returns (uint256) {
        return (collateral[user] * getPaperPrice()) / PRECISION;
    }

    function getMaxBorrow(address user) public view returns (uint256) {
        return (getCollateralValue(user) * MAX_LTV_BPS) / BPS_DENOMINATOR;
    }

    function depositCollateral(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();

        paper.transferFrom(msg.sender, address(this), amount);
        collateral[msg.sender] += amount;

        emit CollateralDeposited(msg.sender, amount);
    }

    function withdrawCollateral(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        if (collateral[msg.sender] < amount) revert InsufficientCollateral();

        collateral[msg.sender] -= amount;
        if (debt[msg.sender] > getMaxBorrow(msg.sender)) revert InsufficientCollateral();

        paper.transfer(msg.sender, amount);

        emit CollateralWithdrawn(msg.sender, amount);
    }

    function borrow(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        if (usdc.balanceOf(address(this)) < amount) revert InsufficientLendingLiquidity();

        uint256 newDebt = debt[msg.sender] + amount;
        if (newDebt > getMaxBorrow(msg.sender)) revert InsufficientCollateral();

        debt[msg.sender] = newDebt;
        usdc.transfer(msg.sender, amount);

        emit Borrowed(msg.sender, amount);
    }

    function repay(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        if (amount > debt[msg.sender]) revert RepayExceedsDebt();

        usdc.transferFrom(msg.sender, address(this), amount);
        debt[msg.sender] -= amount;

        emit Repaid(msg.sender, amount);
    }
}
