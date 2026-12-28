// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title MockAggregatorV3
/// @notice Chainlink AggregatorV3-style price and sequencer feed with min/max circuit-breaker bounds.
contract MockAggregatorV3 {
    address public immutable owner;
    uint8 public immutable decimals;
    int192 public immutable minAnswer;
    int192 public immutable maxAnswer;

    uint80 private _roundId;
    int256 private _answer;
    uint256 private _startedAt;
    uint256 private _updatedAt;
    uint80 private _answeredInRound;

    error OnlyOwner();

    constructor(uint8 _decimals, int192 _minAnswer, int192 _maxAnswer) {
        owner = msg.sender;
        decimals = _decimals;
        minAnswer = _minAnswer;
        maxAnswer = _maxAnswer;
    }

    function setRoundData(
        uint80 roundId_,
        int256 answer_,
        uint256 startedAt_,
        uint256 updatedAt_,
        uint80 answeredInRound_
    ) external {
        if (msg.sender != owner) revert OnlyOwner();

        int256 clamped = answer_;
        if (minAnswer != 0 && clamped < int256(minAnswer)) {
            clamped = int256(minAnswer);
        }
        if (maxAnswer != 0 && clamped > int256(maxAnswer)) {
            clamped = int256(maxAnswer);
        }

        _roundId = roundId_;
        _answer = clamped;
        _startedAt = startedAt_;
        _updatedAt = updatedAt_;
        _answeredInRound = answeredInRound_;
    }

    function latestRoundData()
        external
        view
        returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)
    {
        return (_roundId, _answer, _startedAt, _updatedAt, _answeredInRound);
    }
}
