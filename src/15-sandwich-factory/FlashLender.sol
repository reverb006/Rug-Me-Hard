// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {FactoryToken} from "./FactoryToken.sol";

interface IFlashBorrower {
    function onFlashLoan(address token, uint256 amount, bytes calldata data) external;
}

/// @title FlashLender
/// @notice Zero-fee ERC-20 flash loan facility supporting atomic DeFi liquidity operations.
contract FlashLender {
    mapping(address => bool) public supportedToken;

    event FlashLoan(address indexed borrower, address indexed token, uint256 amount);

    error UnsupportedToken();
    error ZeroAmount();
    error InsufficientLiquidity();
    error RepayFailed();

    constructor(address[] memory tokens) {
        for (uint256 i = 0; i < tokens.length; i++) {
            supportedToken[tokens[i]] = true;
        }
    }

    function flashLoan(address token, uint256 amount, bytes calldata data) external {
        if (!supportedToken[token]) revert UnsupportedToken();
        if (amount == 0) revert ZeroAmount();

        FactoryToken asset = FactoryToken(token);
        uint256 balanceBefore = asset.balanceOf(address(this));
        if (balanceBefore < amount) revert InsufficientLiquidity();

        asset.transfer(msg.sender, amount);
        IFlashBorrower(msg.sender).onFlashLoan(token, amount, data);

        uint256 balanceAfter = asset.balanceOf(address(this));
        if (balanceAfter < balanceBefore) revert RepayFailed();

        emit FlashLoan(msg.sender, token, amount);
    }
}
