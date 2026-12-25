// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IFlashEthBorrower {
    function onFlashLoan(uint256 amount) external;
}

/// @title FlashEthLender
/// @notice Zero-fee native ETH flash loan provider.
contract FlashEthLender {
    error ZeroAmount();
    error InsufficientLiquidity();
    error EthTransferFailed();
    error FlashLoanNotRepaid();

    receive() external payable {}

    function flashLoan(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();

        uint256 balanceBefore = address(this).balance;
        if (balanceBefore < amount) revert InsufficientLiquidity();

        (bool ok,) = msg.sender.call{value: amount}("");
        if (!ok) revert EthTransferFailed();

        IFlashEthBorrower(msg.sender).onFlashLoan(amount);

        if (address(this).balance < balanceBefore) revert FlashLoanNotRepaid();
    }
}
