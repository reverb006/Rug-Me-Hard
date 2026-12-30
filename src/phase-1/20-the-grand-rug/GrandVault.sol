// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {GrandToken} from "./GrandToken.sol";

/// @title GrandVault
/// @notice Governance token staking vault paying ETH loyalty rewards upon unstaking.
contract GrandVault {
    uint256 public constant WAD = 1e18;
    uint256 public constant MIN_STAKE = 10_000e18;
    uint256 public constant ETH_REWARD_PER_GOV = 1e14; // 0.0001 ETH per staked gGOV

    GrandToken public immutable gov;
    mapping(address => uint256) public staked;

    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 govAmount, uint256 ethReward);

    error BelowMinStake();
    error NoStake();
    error EthTransferFailed();

    constructor(GrandToken _gov) {
        gov = _gov;
    }

    receive() external payable {}

    function stake(uint256 amount) external {
        if (amount < MIN_STAKE) revert BelowMinStake();
        gov.transferFrom(msg.sender, address(this), amount);
        staked[msg.sender] += amount;
        emit Staked(msg.sender, amount);
    }

    function withdrawAll() external {
        uint256 amount = staked[msg.sender];
        if (amount == 0) revert NoStake();

        uint256 reward = (amount * ETH_REWARD_PER_GOV) / WAD;
        if (reward > address(this).balance) reward = address(this).balance;

        gov.transfer(msg.sender, amount);
        if (reward > 0) {
            (bool ok,) = msg.sender.call{value: reward}("");
            if (!ok) revert EthTransferFailed();
        }

        staked[msg.sender] = 0;
        emit Withdrawn(msg.sender, amount, reward);
    }
}
