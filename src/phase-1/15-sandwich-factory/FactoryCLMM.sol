// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {FactoryToken} from "./FactoryToken.sol";

/// @title FactoryCLMM
/// @notice Concentrated liquidity AMM with discrete sqrt-price ticks (1e18 WAD scale).
///         Each valid tick `t` represents `sqrtPrice = t * 1e18` (spot price `token1 / token0 = t^2`).
contract FactoryCLMM {
    uint256 public constant WAD = 1e18;
    uint256 public constant MIN_TICK = 10;
    uint256 public constant MAX_TICK = 250;
    uint256 public constant TICK_SPACING = 10;
    uint256 public constant MIN_SQRT_PRICE = MIN_TICK * WAD;
    uint256 public constant MAX_SQRT_PRICE = MAX_TICK * WAD;

    FactoryToken public immutable token0;
    FactoryToken public immutable token1;

    uint256 public sqrtPrice;

    /// @notice Active liquidity in elementary tick interval `[tick, tick + TICK_SPACING]`.
    mapping(uint256 => uint256) public intervalLiquidity;

    /// @notice Per-owner position liquidity keyed by `keccak256(abi.encode(owner, lowerTick, upperTick))`.
    mapping(bytes32 => uint256) public positions;

    event Mint(
        address indexed owner,
        uint256 indexed lowerTick,
        uint256 indexed upperTick,
        uint256 liquidity,
        uint256 amount0,
        uint256 amount1
    );
    event Burn(
        address indexed owner,
        uint256 indexed lowerTick,
        uint256 indexed upperTick,
        uint256 liquidity,
        uint256 amount0,
        uint256 amount1
    );
    event Swap(address indexed sender, bool zeroForOne, uint256 amountIn, uint256 amountOut, uint256 sqrtPriceAfter);

    error InvalidTicks();
    error InvalidSqrtPrice();
    error ZeroLiquidity();
    error ZeroAmount();
    error InsufficientPosition();
    error InsufficientLiquidity();
    error SlippageExceeded();

    constructor(FactoryToken _token0, FactoryToken _token1, uint256 _initialSqrtPrice) {
        if (_initialSqrtPrice < MIN_SQRT_PRICE || _initialSqrtPrice > MAX_SQRT_PRICE) {
            revert InvalidSqrtPrice();
        }
        token0 = _token0;
        token1 = _token1;
        sqrtPrice = _initialSqrtPrice;
    }

    function positionKey(address owner, uint256 lowerTick, uint256 upperTick) public pure returns (bytes32) {
        return keccak256(abi.encode(owner, lowerTick, upperTick));
    }

    function spotPrice() external view returns (uint256) {
        return (sqrtPrice * sqrtPrice) / WAD;
    }

    function mint(uint256 lowerTick, uint256 upperTick, uint256 liquidity)
        external
        returns (uint256 amount0, uint256 amount1)
    {
        _validateTicks(lowerTick, upperTick);
        if (liquidity == 0) revert ZeroLiquidity();

        (amount0, amount1) = getAmountsForLiquidity(sqrtPrice, lowerTick * WAD, upperTick * WAD, liquidity, true);

        for (uint256 t = lowerTick; t < upperTick; t += TICK_SPACING) {
            intervalLiquidity[t] += liquidity;
        }
        positions[positionKey(msg.sender, lowerTick, upperTick)] += liquidity;

        if (amount0 > 0) token0.transferFrom(msg.sender, address(this), amount0);
        if (amount1 > 0) token1.transferFrom(msg.sender, address(this), amount1);

        emit Mint(msg.sender, lowerTick, upperTick, liquidity, amount0, amount1);
    }

    function burn(uint256 lowerTick, uint256 upperTick, uint256 liquidity)
        external
        returns (uint256 amount0, uint256 amount1)
    {
        _validateTicks(lowerTick, upperTick);
        if (liquidity == 0) revert ZeroLiquidity();

        bytes32 key = positionKey(msg.sender, lowerTick, upperTick);
        if (positions[key] < liquidity) revert InsufficientPosition();

        positions[key] -= liquidity;
        for (uint256 t = lowerTick; t < upperTick; t += TICK_SPACING) {
            intervalLiquidity[t] -= liquidity;
        }

        (amount0, amount1) = getAmountsForLiquidity(sqrtPrice, lowerTick * WAD, upperTick * WAD, liquidity, false);

        if (amount0 > 0) token0.transfer(msg.sender, amount0);
        if (amount1 > 0) token1.transfer(msg.sender, amount1);

        emit Burn(msg.sender, lowerTick, upperTick, liquidity, amount0, amount1);
    }

    function swap(bool zeroForOne, uint256 amountIn, uint256 minAmountOut) external returns (uint256 amountOut) {
        if (amountIn == 0) revert ZeroAmount();

        uint256 remainingIn = amountIn;
        uint256 currentSqrtP = sqrtPrice;
        uint256 spacingWad = TICK_SPACING * WAD;

        if (zeroForOne) {
            token0.transferFrom(msg.sender, address(this), amountIn);

            while (remainingIn > 0) {
                if (currentSqrtP <= MIN_SQRT_PRICE) revert InsufficientLiquidity();

                uint256 idxTick = ((currentSqrtP - 1) / spacingWad) * TICK_SPACING;
                uint256 targetSqrtP = idxTick * WAD;
                uint256 liq = intervalLiquidity[idxTick];
                if (liq == 0) revert InsufficientLiquidity();

                uint256 maxIn = _amount0Delta(liq, targetSqrtP, currentSqrtP, true);
                if (remainingIn >= maxIn) {
                    amountOut += _amount1Delta(liq, targetSqrtP, currentSqrtP, false);
                    remainingIn -= maxIn;
                    currentSqrtP = targetSqrtP;
                } else {
                    uint256 num = liq * WAD;
                    uint256 den = num + remainingIn * currentSqrtP;
                    uint256 nextSqrtP = (num * currentSqrtP + den - 1) / den;
                    if (nextSqrtP < targetSqrtP) nextSqrtP = targetSqrtP;
                    if (nextSqrtP > currentSqrtP) nextSqrtP = currentSqrtP;

                    amountOut += _amount1Delta(liq, nextSqrtP, currentSqrtP, false);
                    currentSqrtP = nextSqrtP;
                    remainingIn = 0;
                }
            }

            if (amountOut < minAmountOut) revert SlippageExceeded();
            sqrtPrice = currentSqrtP;
            if (amountOut > 0) token1.transfer(msg.sender, amountOut);
        } else {
            token1.transferFrom(msg.sender, address(this), amountIn);

            while (remainingIn > 0) {
                if (currentSqrtP >= MAX_SQRT_PRICE) revert InsufficientLiquidity();

                uint256 idxTick = (currentSqrtP / spacingWad) * TICK_SPACING;
                uint256 targetSqrtP = (idxTick + TICK_SPACING) * WAD;
                uint256 liq = intervalLiquidity[idxTick];
                if (liq == 0) revert InsufficientLiquidity();

                uint256 maxIn = _amount1Delta(liq, currentSqrtP, targetSqrtP, true);
                if (remainingIn >= maxIn) {
                    amountOut += _amount0Delta(liq, currentSqrtP, targetSqrtP, false);
                    remainingIn -= maxIn;
                    currentSqrtP = targetSqrtP;
                } else {
                    uint256 deltaSqrtP = (remainingIn * WAD) / liq;
                    uint256 nextSqrtP = currentSqrtP + deltaSqrtP;
                    if (nextSqrtP > targetSqrtP) nextSqrtP = targetSqrtP;

                    amountOut += _amount0Delta(liq, currentSqrtP, nextSqrtP, false);
                    currentSqrtP = nextSqrtP;
                    remainingIn = 0;
                }
            }

            if (amountOut < minAmountOut) revert SlippageExceeded();
            sqrtPrice = currentSqrtP;
            if (amountOut > 0) token0.transfer(msg.sender, amountOut);
        }

        emit Swap(msg.sender, zeroForOne, amountIn, amountOut, currentSqrtP);
    }

    function getAmountsForLiquidity(uint256 sqrtP, uint256 sqrtPA, uint256 sqrtPB, uint256 liquidity, bool roundUp)
        public
        pure
        returns (uint256 amount0, uint256 amount1)
    {
        if (sqrtPA >= sqrtPB) revert InvalidTicks();

        if (sqrtP <= sqrtPA) {
            amount0 = _amount0Delta(liquidity, sqrtPA, sqrtPB, roundUp);
        } else if (sqrtP >= sqrtPB) {
            amount1 = _amount1Delta(liquidity, sqrtPA, sqrtPB, roundUp);
        } else {
            amount0 = _amount0Delta(liquidity, sqrtP, sqrtPB, roundUp);
            amount1 = _amount1Delta(liquidity, sqrtPA, sqrtP, roundUp);
        }
    }

    function getLiquidityForAmounts(uint256 sqrtP, uint256 sqrtPA, uint256 sqrtPB, uint256 amount0, uint256 amount1)
        public
        pure
        returns (uint256 liquidity)
    {
        if (sqrtPA >= sqrtPB) revert InvalidTicks();

        if (sqrtP <= sqrtPA) {
            liquidity = _liquidityForAmount0(sqrtPA, sqrtPB, amount0);
        } else if (sqrtP >= sqrtPB) {
            liquidity = _liquidityForAmount1(sqrtPA, sqrtPB, amount1);
        } else {
            uint256 liq0 = _liquidityForAmount0(sqrtP, sqrtPB, amount0);
            uint256 liq1 = _liquidityForAmount1(sqrtPA, sqrtP, amount1);
            liquidity = liq0 < liq1 ? liq0 : liq1;
        }
    }

    function _validateTicks(uint256 lowerTick, uint256 upperTick) internal pure {
        if (lowerTick < MIN_TICK || upperTick > MAX_TICK || lowerTick >= upperTick) {
            revert InvalidTicks();
        }
        if (lowerTick % TICK_SPACING != 0 || upperTick % TICK_SPACING != 0) {
            revert InvalidTicks();
        }
    }

    function _amount0Delta(uint256 liq, uint256 sqrtPA, uint256 sqrtPB, bool roundUp) internal pure returns (uint256) {
        if (sqrtPA >= sqrtPB || liq == 0) return 0;
        uint256 num = liq * (sqrtPB - sqrtPA) * WAD;
        uint256 den = sqrtPA * sqrtPB;
        return roundUp ? (num + den - 1) / den : num / den;
    }

    function _amount1Delta(uint256 liq, uint256 sqrtPA, uint256 sqrtPB, bool roundUp) internal pure returns (uint256) {
        if (sqrtPA >= sqrtPB || liq == 0) return 0;
        uint256 num = liq * (sqrtPB - sqrtPA);
        return roundUp ? (num + WAD - 1) / WAD : num / WAD;
    }

    function _liquidityForAmount0(uint256 sqrtPA, uint256 sqrtPB, uint256 amount0) internal pure returns (uint256) {
        if (sqrtPA >= sqrtPB || amount0 == 0) return 0;
        return (amount0 * sqrtPA * sqrtPB) / ((sqrtPB - sqrtPA) * WAD);
    }

    function _liquidityForAmount1(uint256 sqrtPA, uint256 sqrtPB, uint256 amount1) internal pure returns (uint256) {
        if (sqrtPA >= sqrtPB || amount1 == 0) return 0;
        return (amount1 * WAD) / (sqrtPB - sqrtPA);
    }
}
