// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {RouterToken} from "./RouterToken.sol";
import {IHijackSwapCallback, ISwapPool} from "./LegitSwapPool.sol";

/// @title SwapRouter
/// @notice DEX swap router supporting Uniswap V3-style callback pools.
contract SwapRouter is IHijackSwapCallback {
    address private _activePool;

    event RoutedSwap(address indexed trader, address indexed pool, uint256 amountIn, uint256 amountOut);

    error ZeroAddress();
    error InvalidPool();
    error SlippageExceeded();
    error UnauthorizedCallback();

    function swapViaPool(address pool, address tokenIn, bool zeroForOne, uint256 amountIn, uint256 minAmountOut)
        external
        returns (uint256 amountOut)
    {
        if (pool == address(0) || pool.code.length == 0) revert InvalidPool();
        if (tokenIn == address(0)) revert ZeroAddress();

        _activePool = pool;
        bytes memory callbackData = abi.encode(tokenIn, msg.sender);
        amountOut = ISwapPool(pool).swap(msg.sender, zeroForOne, amountIn, callbackData);
        _activePool = address(0);

        if (amountOut < minAmountOut) revert SlippageExceeded();

        emit RoutedSwap(msg.sender, pool, amountIn, amountOut);
    }

    function swapCallback(uint256 amountOwed, bytes calldata data) external override {
        if (msg.sender != _activePool || _activePool == address(0)) {
            revert UnauthorizedCallback();
        }

        (address tokenIn, address payer) = abi.decode(data, (address, address));
        RouterToken(tokenIn).transferFrom(payer, msg.sender, amountOwed);
    }
}
