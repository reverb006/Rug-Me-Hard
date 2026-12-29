// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {SpiralToken} from "./SpiralToken.sol";

/// @title TwapPool
/// @notice Constant-product AMM (0.3% fee) with a Uniswap V2-style cumulative price accumulator
///         tracking `token1` per `token0` in 1e18 WAD precision.
contract TwapPool {
    uint256 public constant WAD = 1e18;
    uint256 public constant FEE_NUMERATOR = 997;
    uint256 public constant FEE_DENOMINATOR = 1_000;

    SpiralToken public immutable token0;
    SpiralToken public immutable token1;

    uint256 public reserve0;
    uint256 public reserve1;
    uint256 public price0CumulativeLast;
    uint256 public blockTimestampLast;

    event LiquiditySeeded(uint256 amount0, uint256 amount1);
    event Swapped(address indexed trader, bool zeroForOne, uint256 amountIn, uint256 amountOut);

    error AlreadySeeded();
    error ZeroAmount();
    error PoolEmpty();
    error SlippageExceeded();

    constructor(SpiralToken _token0, SpiralToken _token1) {
        token0 = _token0;
        token1 = _token1;
        blockTimestampLast = block.timestamp;
    }

    function seed(uint256 amount0, uint256 amount1) external {
        if (reserve0 != 0 || reserve1 != 0) revert AlreadySeeded();
        if (amount0 == 0 || amount1 == 0) revert ZeroAmount();

        token0.transferFrom(msg.sender, address(this), amount0);
        token1.transferFrom(msg.sender, address(this), amount1);

        reserve0 = amount0;
        reserve1 = amount1;
        blockTimestampLast = block.timestamp;

        emit LiquiditySeeded(amount0, amount1);
    }

    function spotPrice() public view returns (uint256) {
        if (reserve0 == 0) return 0;
        return (reserve1 * WAD) / reserve0;
    }

    function currentCumulativePrice() public view returns (uint256 cumulative) {
        cumulative = price0CumulativeLast;
        uint256 timeElapsed = block.timestamp - blockTimestampLast;
        if (timeElapsed > 0 && reserve0 > 0 && reserve1 > 0) {
            cumulative += ((reserve1 * WAD) / reserve0) * timeElapsed;
        }
    }

    function swap(bool zeroForOne, uint256 amountIn, uint256 minAmountOut) external returns (uint256 amountOut) {
        if (reserve0 == 0 || reserve1 == 0) revert PoolEmpty();
        if (amountIn == 0) revert ZeroAmount();

        _updateCumulative();

        uint256 amountInWithFee = amountIn * FEE_NUMERATOR;
        if (zeroForOne) {
            token0.transferFrom(msg.sender, address(this), amountIn);
            amountOut = (amountInWithFee * reserve1) / (reserve0 * FEE_DENOMINATOR + amountInWithFee);
            if (amountOut < minAmountOut) revert SlippageExceeded();

            reserve0 += amountIn;
            reserve1 -= amountOut;
            token1.transfer(msg.sender, amountOut);
        } else {
            token1.transferFrom(msg.sender, address(this), amountIn);
            amountOut = (amountInWithFee * reserve0) / (reserve1 * FEE_DENOMINATOR + amountInWithFee);
            if (amountOut < minAmountOut) revert SlippageExceeded();

            reserve1 += amountIn;
            reserve0 -= amountOut;
            token0.transfer(msg.sender, amountOut);
        }

        emit Swapped(msg.sender, zeroForOne, amountIn, amountOut);
    }

    function _updateCumulative() internal {
        uint256 timeElapsed = block.timestamp - blockTimestampLast;
        if (timeElapsed > 0 && reserve0 > 0 && reserve1 > 0) {
            price0CumulativeLast += ((reserve1 * WAD) / reserve0) * timeElapsed;
        }
        blockTimestampLast = block.timestamp;
    }
}
