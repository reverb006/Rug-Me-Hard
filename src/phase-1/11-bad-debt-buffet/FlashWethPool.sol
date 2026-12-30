// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {BuffetERC20} from "./BuffetERC20.sol";

interface IFlashWethBorrower {
    function onFlashLoan(uint256 amount) external;
}

/// @title FlashWethPool
/// @notice Zero-fee ERC-20 flash loan provider for wETH.
contract FlashWethPool {
    BuffetERC20 public immutable weth;

    error ZeroAmount();
    error InsufficientLiquidity();
    error FlashLoanNotRepaid();

    constructor(BuffetERC20 _weth) {
        weth = _weth;
    }

    function flashLoan(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();

        uint256 balanceBefore = weth.balanceOf(address(this));
        if (balanceBefore < amount) revert InsufficientLiquidity();

        weth.transfer(msg.sender, amount);
        IFlashWethBorrower(msg.sender).onFlashLoan(amount);

        if (weth.balanceOf(address(this)) < balanceBefore) {
            revert FlashLoanNotRepaid();
        }
    }
}
