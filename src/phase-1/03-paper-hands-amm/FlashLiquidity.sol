// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20Token} from "./ERC20Token.sol";

interface IFlashLoanReceiver {
    function onFlashLoan(address token, uint256 amount, uint256 fee, bytes calldata data) external;
}

/**
 * @title FlashLiquidity
 * @notice Uncollateralized rUSDC flash loan vault charging a 0.05% fee.
 */
contract FlashLiquidity {
    uint256 public constant FEE_BPS = 5;
    uint256 public constant BPS_DENOMINATOR = 10_000;

    ERC20Token public immutable token;

    event FlashLoanExecuted(address indexed receiver, uint256 amount, uint256 fee);

    error ZeroAmount();
    error InsufficientPoolLiquidity();
    error FlashLoanNotRepaid();

    constructor(ERC20Token _token) {
        token = _token;
    }

    function maxFlashLoan() external view returns (uint256) {
        return token.balanceOf(address(this));
    }

    function flashFee(uint256 amount) public pure returns (uint256) {
        return (amount * FEE_BPS) / BPS_DENOMINATOR;
    }

    function flashLoan(IFlashLoanReceiver receiver, uint256 amount, bytes calldata data) external {
        if (amount == 0) revert ZeroAmount();

        uint256 balanceBefore = token.balanceOf(address(this));
        if (amount > balanceBefore) revert InsufficientPoolLiquidity();

        uint256 fee = flashFee(amount);

        token.transfer(address(receiver), amount);
        receiver.onFlashLoan(address(token), amount, fee, data);

        uint256 balanceAfter = token.balanceOf(address(this));
        if (balanceAfter < balanceBefore + fee) revert FlashLoanNotRepaid();

        emit FlashLoanExecuted(address(receiver), amount, fee);
    }
}
