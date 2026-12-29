// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {MintToken} from "./MintToken.sol";

interface IFlashLoanReceiver {
    function onFlashLoan(uint256 amount, uint256 fee, bytes calldata data) external;
}

/// @title FlashLender
/// @notice Liquidity pool providing ERC-20 flash loans with a 0.09% protocol fee.
contract FlashLender {
    uint256 public constant BPS = 10_000;
    uint256 public constant FLASH_FEE_BPS = 9; // 0.09%

    MintToken public immutable token;

    event FlashLoan(address indexed borrower, uint256 amount, uint256 fee);

    error ZeroAmount();
    error InsufficientLiquidity();
    error RepayFailed();

    constructor(MintToken _token) {
        token = _token;
    }

    function flashFee(uint256 amount) public pure returns (uint256) {
        return (amount * FLASH_FEE_BPS) / BPS;
    }

    function flashLoan(uint256 amount, bytes calldata data) external {
        if (amount == 0) revert ZeroAmount();

        uint256 balanceBefore = token.balanceOf(address(this));
        if (balanceBefore < amount) revert InsufficientLiquidity();

        uint256 fee = flashFee(amount);
        token.transfer(msg.sender, amount);

        IFlashLoanReceiver(msg.sender).onFlashLoan(amount, fee, data);

        uint256 balanceAfter = token.balanceOf(address(this));
        if (balanceAfter < balanceBefore + fee) revert RepayFailed();

        emit FlashLoan(msg.sender, amount, fee);
    }
}
