// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {CoupToken} from "./CoupToken.sol";

interface IFlashCoupBorrower {
    function onFlashLoan(uint256 amount) external;
}

/// @title GovFlashPool
/// @notice Zero-fee ERC-20 flash loan pool holding COUP governance liquidity.
contract GovFlashPool {
    CoupToken public immutable coup;

    error ZeroAmount();
    error InsufficientLiquidity();
    error FlashLoanNotRepaid();

    constructor(CoupToken _coup) {
        coup = _coup;
    }

    function flashLoan(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();

        uint256 balanceBefore = coup.balanceOf(address(this));
        if (balanceBefore < amount) revert InsufficientLiquidity();

        coup.transfer(msg.sender, amount);
        IFlashCoupBorrower(msg.sender).onFlashLoan(amount);

        if (coup.balanceOf(address(this)) < balanceBefore) {
            revert FlashLoanNotRepaid();
        }
    }
}
