// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {SnatchUSD} from "./SnatchUSD.sol";

interface IFlashSusdBorrower {
    function onFlashLoan(uint256 amount) external;
}

/// @title FlashSusdPool
/// @notice Zero-fee ERC-20 flash loan provider for sUSD.
contract FlashSusdPool {
    SnatchUSD public immutable susd;

    error ZeroAmount();
    error InsufficientLiquidity();
    error FlashLoanNotRepaid();

    constructor(SnatchUSD _susd) {
        susd = _susd;
    }

    function flashLoan(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();

        uint256 balanceBefore = susd.balanceOf(address(this));
        if (balanceBefore < amount) revert InsufficientLiquidity();

        susd.transfer(msg.sender, amount);
        IFlashSusdBorrower(msg.sender).onFlashLoan(amount);

        if (susd.balanceOf(address(this)) < balanceBefore) {
            revert FlashLoanNotRepaid();
        }
    }
}
