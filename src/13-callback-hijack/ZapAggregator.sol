// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {RouterToken} from "./RouterToken.sol";

/// @title ZapAggregator
/// @notice Cross-DEX zapper routing user swaps across arbitrary external adapters.
contract ZapAggregator {
    bool private _locked;

    event ZapExecuted(address indexed caller, address indexed target, address tokenIn, uint256 amountIn);

    error Reentrant();
    error InvalidTarget();
    error EmptyCalldata();
    error ZapCallFailed();

    modifier nonReentrant() {
        if (_locked) revert Reentrant();
        _locked = true;
        _;
        _locked = false;
    }

    function zap(address tokenIn, uint256 amountIn, address swapTarget, bytes calldata swapCalldata)
        external
        nonReentrant
        returns (bytes memory result)
    {
        if (swapTarget == address(0) || swapTarget == address(this) || swapTarget.code.length == 0) {
            revert InvalidTarget();
        }
        if (swapCalldata.length < 4) revert EmptyCalldata();

        if (amountIn > 0 && tokenIn != address(0)) {
            RouterToken(tokenIn).transferFrom(msg.sender, address(this), amountIn);
            RouterToken(tokenIn).approve(swapTarget, amountIn);
        }

        bool ok;
        (ok, result) = swapTarget.call(swapCalldata);
        if (!ok) revert ZapCallFailed();

        emit ZapExecuted(msg.sender, swapTarget, tokenIn, amountIn);
    }
}
