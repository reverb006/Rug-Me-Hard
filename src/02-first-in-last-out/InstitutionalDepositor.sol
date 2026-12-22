// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {RugUSD} from "./RugUSD.sol";
import {AlphaYieldVault} from "./AlphaYieldVault.sol";

/**
 * @title InstitutionalDepositor
 * @notice Keeper-triggered contract scheduled to deploy institutional liquidity into AlphaYieldVault.
 */
contract InstitutionalDepositor {
    RugUSD public immutable token;
    AlphaYieldVault public immutable vault;
    uint256 public immutable depositAmount;
    bool public executed;

    event ScheduledDepositExecuted(uint256 amount);

    error AlreadyExecuted();

    constructor(RugUSD _token, AlphaYieldVault _vault, uint256 _depositAmount) {
        token = _token;
        vault = _vault;
        depositAmount = _depositAmount;
    }

    /**
     * @notice Permissionless keeper entrypoint to execute the scheduled institutional deposit.
     */
    function executeDeposit() external {
        if (executed) revert AlreadyExecuted();
        executed = true;

        token.approve(address(vault), depositAmount);
        vault.deposit(depositAmount, address(this));

        emit ScheduledDepositExecuted(depositAmount);
    }
}
