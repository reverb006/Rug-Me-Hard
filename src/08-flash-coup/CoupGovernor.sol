// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {CoupToken} from "./CoupToken.sol";
import {CoupTreasury} from "./CoupTreasury.sol";

/// @title CoupGovernor
/// @notice DAO governance module controlling CoupTreasury with normal timelocked execution and supermajority fast-track.
contract CoupGovernor {
    struct Proposal {
        address target;
        uint256 value;
        bytes data;
        uint256 createdAt;
        uint256 votesFor;
        bool executed;
    }

    CoupToken public immutable coup;
    CoupTreasury public immutable treasury;

    uint256 public constant PROPOSAL_THRESHOLD = 10_000e18;
    uint256 public constant NORMAL_QUORUM_BPS = 3_000;
    uint256 public constant SUPERMAJORITY_BPS = 5_500;
    uint256 public constant VOTING_PERIOD = 1 days;
    uint256 public constant TIMELOCK_DELAY = 2 days;

    uint256 public proposalCount;

    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event ProposalCreated(uint256 indexed proposalId, address indexed proposer, address target, uint256 value);
    event VoteCast(uint256 indexed proposalId, address indexed voter, uint256 weight);
    event ProposalExecuted(uint256 indexed proposalId, bool emergency);

    error ZeroAddress();
    error InvalidProposal();
    error AlreadyVoted();
    error AlreadyExecuted();
    error InsufficientVotingPower();
    error TimelockActive();
    error QuorumNotReached();
    error SupermajorityNotReached();

    constructor(CoupToken _coup, CoupTreasury _treasury) {
        coup = _coup;
        treasury = _treasury;
    }

    function propose(address target, uint256 value, bytes calldata data) external returns (uint256 proposalId) {
        if (target == address(0)) revert ZeroAddress();
        if (coup.balanceOf(msg.sender) < PROPOSAL_THRESHOLD) revert InsufficientVotingPower();

        proposalId = ++proposalCount;
        proposals[proposalId] = Proposal({
            target: target, value: value, data: data, createdAt: block.timestamp, votesFor: 0, executed: false
        });

        emit ProposalCreated(proposalId, msg.sender, target, value);
    }

    function vote(uint256 proposalId) external {
        if (proposalId == 0 || proposalId > proposalCount) revert InvalidProposal();

        Proposal storage proposal = proposals[proposalId];
        if (proposal.executed) revert AlreadyExecuted();
        if (hasVoted[proposalId][msg.sender]) revert AlreadyVoted();

        uint256 weight = coup.balanceOf(msg.sender);
        if (weight == 0) revert InsufficientVotingPower();

        hasVoted[proposalId][msg.sender] = true;
        proposal.votesFor += weight;

        emit VoteCast(proposalId, msg.sender, weight);
    }

    function execute(uint256 proposalId) external {
        if (proposalId == 0 || proposalId > proposalCount) revert InvalidProposal();

        Proposal storage proposal = proposals[proposalId];
        if (proposal.executed) revert AlreadyExecuted();
        if (block.timestamp < proposal.createdAt + VOTING_PERIOD + TIMELOCK_DELAY) {
            revert TimelockActive();
        }
        if (proposal.votesFor * 10_000 < coup.totalSupply() * NORMAL_QUORUM_BPS) {
            revert QuorumNotReached();
        }

        proposal.executed = true;
        treasury.executeAction(proposal.target, proposal.value, proposal.data);

        emit ProposalExecuted(proposalId, false);
    }

    function emergencyExecute(uint256 proposalId) external {
        if (proposalId == 0 || proposalId > proposalCount) revert InvalidProposal();

        Proposal storage proposal = proposals[proposalId];
        if (proposal.executed) revert AlreadyExecuted();
        if (proposal.votesFor * 10_000 < coup.totalSupply() * SUPERMAJORITY_BPS) {
            revert SupermajorityNotReached();
        }

        proposal.executed = true;
        treasury.executeAction(proposal.target, proposal.value, proposal.data);

        emit ProposalExecuted(proposalId, true);
    }

    function getProposal(uint256 proposalId) external view returns (Proposal memory) {
        if (proposalId == 0 || proposalId > proposalCount) revert InvalidProposal();
        return proposals[proposalId];
    }
}
