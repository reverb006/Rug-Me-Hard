// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title CoupTreasury
/// @notice DAO ETH treasury controlled exclusively by CoupGovernor.
contract CoupTreasury {
    address public immutable owner;
    address public governance;

    event GovernanceSet(address indexed governance);
    event ActionExecuted(address indexed target, uint256 value, bytes data);

    error OnlyOwner();
    error OnlyGovernance();
    error GovernanceAlreadySet();
    error ZeroAddress();
    error ActionFailed();

    constructor() {
        owner = msg.sender;
    }

    receive() external payable {}

    function setGovernance(address _governance) external {
        if (msg.sender != owner) revert OnlyOwner();
        if (governance != address(0)) revert GovernanceAlreadySet();
        if (_governance == address(0)) revert ZeroAddress();

        governance = _governance;
        emit GovernanceSet(_governance);
    }

    function executeAction(address target, uint256 value, bytes calldata data) external returns (bytes memory) {
        if (msg.sender != governance) revert OnlyGovernance();
        if (target == address(0)) revert ZeroAddress();

        (bool ok, bytes memory result) = target.call{value: value}(data);
        if (!ok) revert ActionFailed();

        emit ActionExecuted(target, value, data);
        return result;
    }
}
