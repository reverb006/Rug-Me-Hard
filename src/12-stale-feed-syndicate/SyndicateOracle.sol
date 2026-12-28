// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {MockAggregatorV3} from "./MockAggregatorV3.sol";

/// @title SyndicateOracle
/// @notice Oracle consumer scaling Chainlink price feeds to 18-decimal USD values.
contract SyndicateOracle {
    MockAggregatorV3 public immutable sequencerFeed;

    uint256 public constant HEARTBEAT = 1 hours;
    uint256 public constant SEQUENCER_GRACE_PERIOD = 1 hours;

    address public immutable owner;
    mapping(address => MockAggregatorV3) public feeds;

    event FeedSet(address indexed asset, address indexed feed);

    error OnlyOwner();
    error ZeroAddress();
    error FeedNotSet();
    error InvalidPrice();

    constructor(MockAggregatorV3 _sequencerFeed) {
        owner = msg.sender;
        sequencerFeed = _sequencerFeed;
    }

    function setFeed(address asset, MockAggregatorV3 feed) external {
        if (msg.sender != owner) revert OnlyOwner();
        if (asset == address(0) || address(feed) == address(0)) revert ZeroAddress();

        feeds[asset] = feed;
        emit FeedSet(asset, address(feed));
    }

    function getPriceUsd18(address asset) external view returns (uint256) {
        MockAggregatorV3 feed = feeds[asset];
        if (address(feed) == address(0)) revert FeedNotSet();

        (, int256 answer,,,) = feed.latestRoundData();
        if (answer <= 0) revert InvalidPrice();

        uint8 dec = feed.decimals();
        if (dec < 18) {
            return uint256(answer) * (10 ** (18 - dec));
        }
        return uint256(answer) / (10 ** (dec - 18));
    }
}
