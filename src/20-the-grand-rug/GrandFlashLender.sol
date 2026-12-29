// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {GrandToken} from "./GrandToken.sol";

interface IGrandFlashReceiver {
    function onFlashLoan(uint256 amount, bytes calldata data) external;
}

/// @title GrandFlashLender
/// @notice Zero-fee gUSDC flash loan provider.
contract GrandFlashLender {
    GrandToken public immutable usdc;

    event FlashLoan(address indexed borrower, uint256 amount);

    error ZeroAmount();
    error InsufficientLiquidity();
    error RepayFailed();

    constructor(GrandToken _usdc) {
        usdc = _usdc;
    }

    function flashLoan(uint256 amount, bytes calldata data) external {
        if (amount == 0) revert ZeroAmount();
        uint256 balanceBefore = usdc.balanceOf(address(this));
        if (balanceBefore < amount) revert InsufficientLiquidity();

        usdc.transfer(msg.sender, amount);
        IGrandFlashReceiver(msg.sender).onFlashLoan(amount, data);

        if (usdc.balanceOf(address(this)) < balanceBefore) revert RepayFailed();
        emit FlashLoan(msg.sender, amount);
    }
}
