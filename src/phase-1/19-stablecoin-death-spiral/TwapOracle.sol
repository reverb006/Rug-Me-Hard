// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {TwapPool} from "./TwapPool.sol";

/// @title TwapOracle
/// @notice Time-weighted average price oracle reading cumulative observations from a TwapPool.
contract TwapOracle {
    TwapPool public immutable pool;
    uint256 public immutable period;

    uint256 public price0CumulativeLast;
    uint256 public blockTimestampLast;
    uint256 public twapPrice;

    event OracleUpdated(uint256 newTwapPrice, uint256 timestamp);

    error PeriodNotElapsed();
    error PoolNotSeeded();

    constructor(TwapPool _pool, uint256 _period) {
        uint256 spot = _pool.spotPrice();
        if (spot == 0) revert PoolNotSeeded();

        pool = _pool;
        period = _period;
        price0CumulativeLast = _pool.currentCumulativePrice();
        blockTimestampLast = block.timestamp;
        twapPrice = spot;
    }

    function update() external returns (uint256) {
        uint256 timeElapsed = block.timestamp - blockTimestampLast;
        if (timeElapsed < period) revert PeriodNotElapsed();

        uint256 currentCumulative = pool.currentCumulativePrice();
        twapPrice = (currentCumulative - price0CumulativeLast) / timeElapsed;
        price0CumulativeLast = currentCumulative;
        blockTimestampLast = block.timestamp;

        emit OracleUpdated(twapPrice, block.timestamp);
        return twapPrice;
    }
}
