// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {GrandToken} from "./GrandToken.sol";
import {GrandPool} from "./GrandPool.sol";

/// @title GrandLend
/// @notice Collateralized lending market letting users post gGOV collateral to borrow gUSDC up to 75% LTV.
contract GrandLend {
    uint256 public constant WAD = 1e18;
    uint256 public constant BPS = 10_000;
    uint256 public constant LTV_BPS = 7_500; // 75%

    GrandToken public immutable gov;
    GrandToken public immutable usdc;
    GrandPool public immutable pool;

    mapping(address => uint256) public collateralOf;
    mapping(address => uint256) public debtOf;

    event CollateralDeposited(address indexed user, uint256 govAmount);
    event CollateralWithdrawn(address indexed user, uint256 govAmount);
    event Borrowed(address indexed user, uint256 usdcAmount);
    event Repaid(address indexed user, uint256 usdcAmount);

    error ZeroAmount();
    error InsufficientCollateral();
    error InsufficientLiquidity();
    error ExceedsBorrowLimit();

    constructor(GrandToken _gov, GrandToken _usdc, GrandPool _pool) {
        gov = _gov;
        usdc = _usdc;
        pool = _pool;
    }

    function maxBorrow(address user) public view returns (uint256) {
        uint256 govPrice = pool.govSpotPrice();
        uint256 collateralValue = (collateralOf[user] * govPrice) / WAD;
        return (collateralValue * LTV_BPS) / BPS;
    }

    function depositCollateral(uint256 govAmount) external {
        if (govAmount == 0) revert ZeroAmount();
        gov.transferFrom(msg.sender, address(this), govAmount);
        collateralOf[msg.sender] += govAmount;
        emit CollateralDeposited(msg.sender, govAmount);
    }

    function withdrawCollateral(uint256 govAmount) external {
        if (govAmount == 0) revert ZeroAmount();
        if (collateralOf[msg.sender] < govAmount) revert InsufficientCollateral();

        collateralOf[msg.sender] -= govAmount;
        if (debtOf[msg.sender] > maxBorrow(msg.sender)) revert ExceedsBorrowLimit();

        gov.transfer(msg.sender, govAmount);
        emit CollateralWithdrawn(msg.sender, govAmount);
    }

    function borrow(uint256 usdcAmount) external {
        if (usdcAmount == 0) revert ZeroAmount();
        if (usdc.balanceOf(address(this)) < usdcAmount) revert InsufficientLiquidity();

        debtOf[msg.sender] += usdcAmount;
        if (debtOf[msg.sender] > maxBorrow(msg.sender)) revert ExceedsBorrowLimit();

        usdc.transfer(msg.sender, usdcAmount);
        emit Borrowed(msg.sender, usdcAmount);
    }

    function repay(uint256 usdcAmount) external {
        if (usdcAmount == 0) revert ZeroAmount();
        uint256 debt = debtOf[msg.sender];
        uint256 payAmount = usdcAmount > debt ? debt : usdcAmount;
        if (payAmount == 0) revert ZeroAmount();

        usdc.transferFrom(msg.sender, address(this), payAmount);
        debtOf[msg.sender] -= payAmount;
        emit Repaid(msg.sender, payAmount);
    }
}
