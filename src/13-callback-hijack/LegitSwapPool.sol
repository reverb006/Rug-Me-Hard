// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {RouterToken} from "./RouterToken.sol";

interface IHijackSwapCallback {
    function swapCallback(uint256 amountOwed, bytes calldata data) external;
}

interface ISwapPool {
    function swap(address recipient, bool zeroForOne, uint256 amountIn, bytes calldata data)
        external
        returns (uint256 amountOut);
}

/// @title LegitSwapPool
/// @notice Uniswap V3-style callback swap pool trading rWETH (token0) and rUSDC (token1).
contract LegitSwapPool is ISwapPool {
    RouterToken public immutable token0;
    RouterToken public immutable token1;

    uint256 public reserve0;
    uint256 public reserve1;

    bool private _locked;

    error Reentrant();
    error ZeroAmount();
    error AlreadyInitialized();
    error InsufficientPayment();

    modifier nonReentrant() {
        if (_locked) revert Reentrant();
        _locked = true;
        _;
        _locked = false;
    }

    constructor(RouterToken _token0, RouterToken _token1) {
        token0 = _token0;
        token1 = _token1;
    }

    function initLiquidity(uint256 amount0, uint256 amount1) external nonReentrant {
        if (reserve0 != 0 || reserve1 != 0) revert AlreadyInitialized();
        if (amount0 == 0 || amount1 == 0) revert ZeroAmount();

        token0.transferFrom(msg.sender, address(this), amount0);
        token1.transferFrom(msg.sender, address(this), amount1);

        reserve0 = amount0;
        reserve1 = amount1;
    }

    function swap(address recipient, bool zeroForOne, uint256 amountIn, bytes calldata data)
        external
        override
        nonReentrant
        returns (uint256 amountOut)
    {
        if (amountIn == 0) revert ZeroAmount();

        (RouterToken tokIn, RouterToken tokOut, uint256 resIn, uint256 resOut) =
            zeroForOne ? (token0, token1, reserve0, reserve1) : (token1, token0, reserve1, reserve0);

        uint256 amountInWithFee = amountIn * 997;
        amountOut = (amountInWithFee * resOut) / (resIn * 1000 + amountInWithFee);

        uint256 balanceInBefore = tokIn.balanceOf(address(this));
        tokOut.transfer(recipient, amountOut);

        IHijackSwapCallback(msg.sender).swapCallback(amountIn, data);

        if (tokIn.balanceOf(address(this)) < balanceInBefore + amountIn) {
            revert InsufficientPayment();
        }

        if (zeroForOne) {
            reserve0 += amountIn;
            reserve1 -= amountOut;
        } else {
            reserve1 += amountIn;
            reserve0 -= amountOut;
        }
    }
}
