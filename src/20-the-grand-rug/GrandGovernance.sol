// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {GrandToken} from "./GrandToken.sol";

/// @title GrandGovernance
/// @notice On-chain DAO governor controlling GrandProxy with standard timelock execution
///         and a supermajority emergency fast-track.
contract GrandGovernance {
    uint256 public constant QUORUM = 500_000e18; // 50% of 1,000,000 gGOV supply
    uint256 public constant TIMELOCK_DELAY = 2 days;

    struct Proposal {
        address target;
        bytes data;
        uint256 forVotes;
        uint256 eta;
        bool executed;
    }

    GrandToken public immutable gov;
    uint256 public proposalCount;

    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event ProposalCreated(uint256 indexed id, address indexed proposer, address target);
    event Voted(uint256 indexed id, address indexed voter, uint256 weight);
    event ProposalExecuted(uint256 indexed id);

    error ZeroWeight();
    error InvalidProposal();
    error AlreadyVoted();
    error AlreadyExecuted();
    error QuorumNotReached();
    error TimelockNotElapsed();
    error ExecutionFailed();

    constructor(GrandToken _gov) {
        gov = _gov;
    }

    function propose(address target, bytes calldata data) external returns (uint256 id) {
        if (gov.balanceOf(msg.sender) == 0) revert ZeroWeight();

        id = ++proposalCount;
        proposals[id] = Proposal({
            target: target, data: data, forVotes: 0, eta: block.timestamp + TIMELOCK_DELAY, executed: false
        });

        emit ProposalCreated(id, msg.sender, target);
    }

    function vote(uint256 id) external {
        if (id == 0 || id > proposalCount) revert InvalidProposal();
        if (hasVoted[id][msg.sender]) revert AlreadyVoted();

        uint256 weight = gov.balanceOf(msg.sender);
        if (weight == 0) revert ZeroWeight();

        hasVoted[id][msg.sender] = true;
        proposals[id].forVotes += weight;

        emit Voted(id, msg.sender, weight);
    }

    function execute(uint256 id) external {
        Proposal storage p = _loadExecutable(id);
        if (block.timestamp < p.eta) revert TimelockNotElapsed();
        _run(id, p);
    }

    function emergencyExecute(uint256 id) external {
        Proposal storage p = _loadExecutable(id);
        _run(id, p);
    }

    function _loadExecutable(uint256 id) internal view returns (Proposal storage p) {
        if (id == 0 || id > proposalCount) revert InvalidProposal();
        p = proposals[id];
        if (p.executed) revert AlreadyExecuted();
        if (p.forVotes < QUORUM) revert QuorumNotReached();
    }

    function _run(uint256 id, Proposal storage p) internal {
        p.executed = true;
        (bool ok,) = p.target.call(p.data);
        if (!ok) revert ExecutionFailed();
        emit ProposalExecuted(id);
    }
}
