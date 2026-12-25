// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {GhostPool} from "./GhostPool.sol";

/// @title GhostLend
/// @notice Lending market accepting GhostPool LP (gLP) as collateral valued via getVirtualPrice().
contract GhostLend {
    GhostPool public immutable pool;

    uint256 public constant LTV = 80;

    mapping(address => uint256) public collateralOf;
    mapping(address => uint256) public debtOf;

    bool private _locked;

    event CollateralDeposited(address indexed user, uint256 lpAmount);
    event CollateralWithdrawn(address indexed user, uint256 lpAmount);
    event Borrowed(address indexed user, uint256 ethAmount);
    event Repaid(address indexed user, uint256 ethAmount);

    error Reentrant();
    error ZeroAmount();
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

    constructor(GhostPool _pool) {
        pool = _pool;
    }

    receive() external payable {}

    function depositCollateral(uint256 lpAmount) external nonReentrant {
        if (lpAmount == 0) revert ZeroAmount();

        pool.transferFrom(msg.sender, address(this), lpAmount);
        collateralOf[msg.sender] += lpAmount;

        emit CollateralDeposited(msg.sender, lpAmount);
    }

    function withdrawCollateral(uint256 lpAmount) external nonReentrant {
        if (lpAmount == 0) revert ZeroAmount();
        if (collateralOf[msg.sender] < lpAmount) revert InsufficientCollateral();

        uint256 remainingLp = collateralOf[msg.sender] - lpAmount;
        uint256 remainingValue = (remainingLp * pool.getVirtualPrice()) / 1e18;
        if (debtOf[msg.sender] * 100 > remainingValue * LTV) {
            revert InsufficientCollateral();
        }

        collateralOf[msg.sender] = remainingLp;
        pool.transfer(msg.sender, lpAmount);

        emit CollateralWithdrawn(msg.sender, lpAmount);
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
        return (collateralOf[user] * pool.getVirtualPrice()) / 1e18;
    }

    function maxBorrowable(address user) external view returns (uint256) {
        uint256 limit = (collateralValueEth(user) * LTV) / 100;
        uint256 debt = debtOf[user];
        return limit > debt ? limit - debt : 0;
    }
}
