// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {GrandToken} from "./GrandToken.sol";

/// @title GrandPool
/// @notice Constant-product AMM (0.3% fee) pairing gGOV and gUSDC and serving live spot price quotes.
contract GrandPool {
    uint256 public constant WAD = 1e18;
    uint256 public constant FEE_NUM = 997;
    uint256 public constant FEE_DEN = 1_000;

    GrandToken public immutable gov;
    GrandToken public immutable usdc;

    uint256 public reserveGov;
    uint256 public reserveUsdc;

    event LiquiditySeeded(uint256 govAmount, uint256 usdcAmount);
    event Swapped(address indexed trader, bool govToUsdc, uint256 amountIn, uint256 amountOut);

    error AlreadySeeded();
    error ZeroAmount();
    error PoolEmpty();
    error SlippageExceeded();

    constructor(GrandToken _gov, GrandToken _usdc) {
        gov = _gov;
        usdc = _usdc;
    }

    function seed(uint256 govAmount, uint256 usdcAmount) external {
        if (reserveGov != 0 || reserveUsdc != 0) revert AlreadySeeded();
        if (govAmount == 0 || usdcAmount == 0) revert ZeroAmount();

        gov.transferFrom(msg.sender, address(this), govAmount);
        usdc.transferFrom(msg.sender, address(this), usdcAmount);

        reserveGov = govAmount;
        reserveUsdc = usdcAmount;

        emit LiquiditySeeded(govAmount, usdcAmount);
    }

    function govSpotPrice() external view returns (uint256) {
        if (reserveGov == 0) return 0;
        return (reserveUsdc * WAD) / reserveGov;
    }

    function swap(bool govToUsdc, uint256 amountIn, uint256 minAmountOut) external returns (uint256 amountOut) {
        if (reserveGov == 0 || reserveUsdc == 0) revert PoolEmpty();
        if (amountIn == 0) revert ZeroAmount();

        uint256 inWithFee = amountIn * FEE_NUM;
        if (govToUsdc) {
            gov.transferFrom(msg.sender, address(this), amountIn);
            amountOut = (inWithFee * reserveUsdc) / (reserveGov * FEE_DEN + inWithFee);
            if (amountOut < minAmountOut) revert SlippageExceeded();

            reserveGov += amountIn;
            reserveUsdc -= amountOut;
            usdc.transfer(msg.sender, amountOut);
        } else {
            usdc.transferFrom(msg.sender, address(this), amountIn);
            amountOut = (inWithFee * reserveGov) / (reserveUsdc * FEE_DEN + inWithFee);
            if (amountOut < minAmountOut) revert SlippageExceeded();

            reserveUsdc += amountIn;
            reserveGov -= amountOut;
            gov.transfer(msg.sender, amountOut);
        }

        emit Swapped(msg.sender, govToUsdc, amountIn, amountOut);
    }
}
