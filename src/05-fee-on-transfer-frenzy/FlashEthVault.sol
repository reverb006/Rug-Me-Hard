// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IFlashEthReceiver {
    function onFlashEth(uint256 amount, bytes calldata data) external payable;
}

/**
 * @title FlashEthVault
 * @notice Zero-fee native ETH flash loan pool.
 */
contract FlashEthVault {
    uint256 private locked = 1;

    event FlashLoanExecuted(address indexed receiver, uint256 amount);

    error Reentrancy();
    error ZeroAmount();
    error InsufficientLiquidity();
    error FlashLoanNotRepaid();

    modifier nonReentrant() {
        if (locked != 1) revert Reentrancy();
        locked = 2;
        _;
        locked = 1;
    }

    function maxFlashLoan() external view returns (uint256) {
        return address(this).balance;
    }

    function flashLoan(IFlashEthReceiver receiver, uint256 amount, bytes calldata data) external nonReentrant {
        if (amount == 0) revert ZeroAmount();

        uint256 balanceBefore = address(this).balance;
        if (amount > balanceBefore) revert InsufficientLiquidity();

        receiver.onFlashEth{value: amount}(amount, data);

        if (address(this).balance < balanceBefore) revert FlashLoanNotRepaid();

        emit FlashLoanExecuted(address(receiver), amount);
    }

    receive() external payable {}
}
