// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {FactoryToken} from "./FactoryToken.sol";
import {FactoryCLMM} from "./FactoryCLMM.sol";

/// @title SandwichVault
/// @notice Automated concentrated liquidity vault that manages a centered tick position on FactoryCLMM
///         and allows permissionless re-centering whenever price moves out of range.
contract SandwichVault {
    uint256 public constant WAD = 1e18;
    uint256 public constant BPS = 10_000;
    uint256 public constant MAX_SLIPPAGE_BPS = 200; // 2%
    uint256 public constant RANGE_HALF_WIDTH = 10;
    uint256 public constant REBALANCE_COOLDOWN = 1 hours;

    FactoryCLMM public immutable pool;
    FactoryToken public immutable token0;
    FactoryToken public immutable token1;

    uint256 public posLower;
    uint256 public posUpper;
    uint256 public posLiquidity;
    uint256 public lastRebalance;

    uint256 public totalShares;
    mapping(address => uint256) public balanceOf;

    event Deposit(address indexed user, uint256 amount0, uint256 amount1, uint256 shares);
    event Withdraw(address indexed user, uint256 shares, uint256 amount0, uint256 amount1);
    event Rebalanced(uint256 newLower, uint256 newUpper, uint256 newLiquidity, uint256 sqrtPriceAfter);

    error ZeroShares();
    error InsufficientShares();
    error OutOfRange();
    error StillInRange();
    error CooldownActive();

    constructor(FactoryCLMM _pool, uint256 _initialLower, uint256 _initialUpper) {
        pool = _pool;
        token0 = _pool.token0();
        token1 = _pool.token1();
        posLower = _initialLower;
        posUpper = _initialUpper;
    }

    function totalAssets() public view returns (uint256 amount0, uint256 amount1) {
        if (posLiquidity > 0) {
            uint256 sqrtP = pool.sqrtPrice();
            uint256 lowerSqrtP = posLower * WAD;
            uint256 upperSqrtP = posUpper * WAD;
            (amount0, amount1) = pool.getAmountsForLiquidity(sqrtP, lowerSqrtP, upperSqrtP, posLiquidity, false);
        }
        amount0 += token0.balanceOf(address(this));
        amount1 += token1.balanceOf(address(this));
    }

    function deposit(uint256 amount0, uint256 amount1) external returns (uint256 shares) {
        uint256 currentSqrtP = pool.sqrtPrice();
        uint256 lowerSqrtP = posLower * WAD;
        uint256 upperSqrtP = posUpper * WAD;
        if (currentSqrtP <= lowerSqrtP || currentSqrtP >= upperSqrtP) {
            revert OutOfRange();
        }

        uint256 used0;
        uint256 used1;

        if (totalShares == 0) {
            uint256 liq = pool.getLiquidityForAmounts(currentSqrtP, lowerSqrtP, upperSqrtP, amount0, amount1);
            if (liq == 0) revert ZeroShares();

            (used0, used1) = pool.getAmountsForLiquidity(currentSqrtP, lowerSqrtP, upperSqrtP, liq, true);
            token0.transferFrom(msg.sender, address(this), used0);
            token1.transferFrom(msg.sender, address(this), used1);

            token0.approve(address(pool), used0);
            token1.approve(address(pool), used1);
            pool.mint(posLower, posUpper, liq);

            posLiquidity = liq;
            shares = liq;
        } else {
            (uint256 total0, uint256 total1) = totalAssets();
            uint256 shares0 = (amount0 * totalShares) / total0;
            uint256 shares1 = (amount1 * totalShares) / total1;
            shares = shares0 < shares1 ? shares0 : shares1;
            if (shares == 0) revert ZeroShares();

            used0 = (shares * total0 + totalShares - 1) / totalShares;
            used1 = (shares * total1 + totalShares - 1) / totalShares;

            token0.transferFrom(msg.sender, address(this), used0);
            token1.transferFrom(msg.sender, address(this), used1);

            uint256 bal0 = token0.balanceOf(address(this));
            uint256 bal1 = token1.balanceOf(address(this));
            uint256 addLiq = pool.getLiquidityForAmounts(currentSqrtP, lowerSqrtP, upperSqrtP, bal0, bal1);
            if (addLiq > 0) {
                token0.approve(address(pool), bal0);
                token1.approve(address(pool), bal1);
                pool.mint(posLower, posUpper, addLiq);
                posLiquidity += addLiq;
            }
        }

        totalShares += shares;
        balanceOf[msg.sender] += shares;

        emit Deposit(msg.sender, used0, used1, shares);
    }

    function withdraw(uint256 shares) external returns (uint256 amount0, uint256 amount1) {
        if (shares == 0) revert ZeroShares();
        if (balanceOf[msg.sender] < shares) revert InsufficientShares();

        uint256 supply = totalShares;
        uint256 idle0 = (token0.balanceOf(address(this)) * shares) / supply;
        uint256 idle1 = (token1.balanceOf(address(this)) * shares) / supply;
        uint256 liqToBurn = (posLiquidity * shares) / supply;

        balanceOf[msg.sender] -= shares;
        totalShares -= shares;

        uint256 burned0;
        uint256 burned1;
        if (liqToBurn > 0) {
            posLiquidity -= liqToBurn;
            (burned0, burned1) = pool.burn(posLower, posUpper, liqToBurn);
        }

        amount0 = burned0 + idle0;
        amount1 = burned1 + idle1;

        if (amount0 > 0) token0.transfer(msg.sender, amount0);
        if (amount1 > 0) token1.transfer(msg.sender, amount1);

        emit Withdraw(msg.sender, shares, amount0, amount1);
    }

    function rebalance() external {
        if (lastRebalance != 0 && block.timestamp < lastRebalance + REBALANCE_COOLDOWN) {
            revert CooldownActive();
        }

        uint256 currentSqrtP = pool.sqrtPrice();
        if (currentSqrtP > posLower * WAD && currentSqrtP < posUpper * WAD) {
            revert StillInRange();
        }

        if (posLiquidity > 0) {
            uint256 liq = posLiquidity;
            posLiquidity = 0;
            pool.burn(posLower, posUpper, liq);
        }

        uint256 bal0 = token0.balanceOf(address(this));
        uint256 bal1 = token1.balanceOf(address(this));
        uint256 price = (currentSqrtP * currentSqrtP) / WAD;
        uint256 val0 = (bal0 * price) / WAD;

        if (bal1 > val0) {
            uint256 swapIn = (bal1 - val0) / 2;
            if (swapIn > 0) {
                uint256 expectedOut = (swapIn * WAD) / price;
                uint256 minOut = (expectedOut * (BPS - MAX_SLIPPAGE_BPS)) / BPS;
                token1.approve(address(pool), swapIn);
                pool.swap(false, swapIn, minOut);
            }
        } else if (val0 > bal1) {
            uint256 swapIn = (((val0 - bal1) / 2) * WAD) / price;
            if (swapIn > 0) {
                uint256 expectedOut = (swapIn * price) / WAD;
                uint256 minOut = (expectedOut * (BPS - MAX_SLIPPAGE_BPS)) / BPS;
                token0.approve(address(pool), swapIn);
                pool.swap(true, swapIn, minOut);
            }
        }

        uint256 newSqrtP = pool.sqrtPrice();
        uint256 spacing = pool.TICK_SPACING();
        uint256 spacingWad = spacing * WAD;
        uint256 centerTick = ((newSqrtP + spacingWad / 2) / spacingWad) * spacing;

        uint256 minCenter = pool.MIN_TICK() + RANGE_HALF_WIDTH;
        uint256 maxCenter = pool.MAX_TICK() - RANGE_HALF_WIDTH;
        if (centerTick < minCenter) centerTick = minCenter;
        if (centerTick > maxCenter) centerTick = maxCenter;

        uint256 newLower = centerTick - RANGE_HALF_WIDTH;
        uint256 newUpper = centerTick + RANGE_HALF_WIDTH;

        uint256 deploy0 = token0.balanceOf(address(this));
        uint256 deploy1 = token1.balanceOf(address(this));
        uint256 newLiq = pool.getLiquidityForAmounts(newSqrtP, newLower * WAD, newUpper * WAD, deploy0, deploy1);

        if (newLiq > 0) {
            token0.approve(address(pool), deploy0);
            token1.approve(address(pool), deploy1);
            pool.mint(newLower, newUpper, newLiq);
        }

        posLower = newLower;
        posUpper = newUpper;
        posLiquidity = newLiq;
        lastRebalance = block.timestamp;

        emit Rebalanced(newLower, newUpper, newLiq, newSqrtP);
    }
}
