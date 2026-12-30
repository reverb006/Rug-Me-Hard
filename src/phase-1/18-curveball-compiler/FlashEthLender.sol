// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IEthFlashBorrower {
    function onEthFlashLoan(uint256 amount, bytes calldata data) external payable;
}

/// @title FlashEthLender
/// @notice Zero-fee native ETH flash loan facility.
contract FlashEthLender {
    event FlashLoan(address indexed borrower, uint256 amount);

    error ZeroAmount();
    error InsufficientLiquidity();
    error RepayFailed();

    receive() external payable {}

    function flashLoan(uint256 amount, bytes calldata data) external {
        if (amount == 0) revert ZeroAmount();
        uint256 balanceBefore = address(this).balance;
        if (balanceBefore < amount) revert InsufficientLiquidity();

        IEthFlashBorrower(msg.sender).onEthFlashLoan{value: amount}(amount, data);

        if (address(this).balance < balanceBefore) revert RepayFailed();
        emit FlashLoan(msg.sender, amount);
    }
}
