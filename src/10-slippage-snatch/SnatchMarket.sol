// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {SnatchUSD} from "./SnatchUSD.sol";

/// @title SnatchMarket
/// @notice Compound-style tokenized collateral market accepting sUSD shares to borrow ETH at 80% LTV.
contract SnatchMarket {
    SnatchUSD public immutable susd;

    uint256 public constant LTV = 80;
    uint256 public constant SUSD_PER_ETH = 2_000;

    uint256 public totalShares;
    mapping(address => uint256) public sharesOf;
    mapping(address => uint256) public debtOf;

    bool private _locked;

    event Minted(address indexed user, uint256 underlyingAmount, uint256 sharesMinted);
    event Redeemed(address indexed user, uint256 underlyingAmount, uint256 sharesBurned);
    event Borrowed(address indexed user, uint256 ethAmount);
    event Repaid(address indexed user, uint256 ethAmount);

    error Reentrant();
    error ZeroAmount();
    error ZeroShares();
    error InsufficientShares();
    error InsufficientCollateral();
    error InsufficientLiquidity();
    error ExceedsDebt();
    error EthTransferFailed();

    modifier nonReentrant() {
        if (_locked) revert Reentrant();
        _locked = true;
        _;
        _locked = false;
    }

    constructor(SnatchUSD _susd) {
        susd = _susd;
    }

    receive() external payable {}

    function exchangeRate() public view returns (uint256) {
        if (totalShares == 0) return 1e18;
        return (susd.balanceOf(address(this)) * 1e18) / totalShares;
    }

    function mint(uint256 underlyingAmount) external nonReentrant returns (uint256 sharesMinted) {
        if (underlyingAmount == 0) revert ZeroAmount();

        uint256 rate = exchangeRate();
        susd.transferFrom(msg.sender, address(this), underlyingAmount);

        sharesMinted = (underlyingAmount * 1e18) / rate;
        if (sharesMinted == 0) revert ZeroShares();

        totalShares += sharesMinted;
        sharesOf[msg.sender] += sharesMinted;

        emit Minted(msg.sender, underlyingAmount, sharesMinted);
    }

    function redeem(uint256 sharesToBurn) external nonReentrant returns (uint256 underlyingAmount) {
        if (sharesToBurn == 0) revert ZeroShares();
        if (sharesOf[msg.sender] < sharesToBurn) revert InsufficientShares();

        uint256 rate = exchangeRate();
        underlyingAmount = (sharesToBurn * rate) / 1e18;
        if (underlyingAmount == 0) revert ZeroAmount();

        uint256 remainingShares = sharesOf[msg.sender] - sharesToBurn;
        uint256 remainingValueEth = (remainingShares * rate) / 1e18 / SUSD_PER_ETH;
        if (debtOf[msg.sender] * 100 > remainingValueEth * LTV) {
            revert InsufficientCollateral();
        }

        sharesOf[msg.sender] = remainingShares;
        totalShares -= sharesToBurn;

        susd.transfer(msg.sender, underlyingAmount);
        emit Redeemed(msg.sender, underlyingAmount, sharesToBurn);
    }

    function redeemUnderlying(uint256 underlyingAmount) external nonReentrant returns (uint256 sharesToBurn) {
        if (underlyingAmount == 0) revert ZeroAmount();
        if (susd.balanceOf(address(this)) < underlyingAmount) revert InsufficientLiquidity();

        uint256 rate = exchangeRate();
        sharesToBurn = (underlyingAmount * 1e18) / rate;
        if (sharesToBurn == 0) revert ZeroShares();
        if (sharesOf[msg.sender] < sharesToBurn) revert InsufficientShares();

        uint256 remainingShares = sharesOf[msg.sender] - sharesToBurn;
        uint256 remainingValueEth = (remainingShares * rate) / 1e18 / SUSD_PER_ETH;
        if (debtOf[msg.sender] * 100 > remainingValueEth * LTV) {
            revert InsufficientCollateral();
        }

        sharesOf[msg.sender] = remainingShares;
        totalShares -= sharesToBurn;

        susd.transfer(msg.sender, underlyingAmount);
        emit Redeemed(msg.sender, underlyingAmount, sharesToBurn);
    }

    function borrow(uint256 ethAmount) external nonReentrant {
        if (ethAmount == 0) revert ZeroAmount();
        if (address(this).balance < ethAmount) revert InsufficientLiquidity();

        uint256 newDebt = debtOf[msg.sender] + ethAmount;
        if (newDebt * 100 > collateralValueEth(msg.sender) * LTV) {
            revert InsufficientCollateral();
        }

        debtOf[msg.sender] = newDebt;

        (bool ok,) = msg.sender.call{value: ethAmount}("");
        if (!ok) revert EthTransferFailed();

        emit Borrowed(msg.sender, ethAmount);
    }

    function repay() external payable nonReentrant {
        if (msg.value == 0) revert ZeroAmount();
        if (msg.value > debtOf[msg.sender]) revert ExceedsDebt();

        debtOf[msg.sender] -= msg.value;
        emit Repaid(msg.sender, msg.value);
    }

    function collateralValueEth(address user) public view returns (uint256) {
        return (sharesOf[user] * exchangeRate()) / 1e18 / SUSD_PER_ETH;
    }

    function maxBorrowable(address user) external view returns (uint256) {
        uint256 limit = (collateralValueEth(user) * LTV) / 100;
        uint256 debt = debtOf[user];
        return limit > debt ? limit - debt : 0;
    }
}
