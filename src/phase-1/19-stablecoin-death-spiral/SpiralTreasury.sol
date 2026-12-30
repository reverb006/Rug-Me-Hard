// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {SpiralToken} from "./SpiralToken.sol";
import {TwapOracle} from "./TwapOracle.sol";

/// @title SpiralTreasury
/// @notice Fractional-reserve algorithmic stablecoin treasury minting and redeeming SPIRAL
///         using a dynamic collateral ratio (sUSDC + TITAN) driven by TWAP peg feeds.
contract SpiralTreasury {
    uint256 public constant WAD = 1e18;
    uint256 public constant BPS = 10_000;
    uint256 public constant MIN_CR = 2_000; // 20%
    uint256 public constant MAX_CR = 10_000; // 100%
    uint256 public constant CR_STEP = 2_000; // 20% per refresh
    uint256 public constant CR_COOLDOWN = 10 minutes;
    uint256 public constant PEG_HIGH = 1005e15; // $1.005
    uint256 public constant PEG_LOW = 995e15; // $0.995

    SpiralToken public immutable usdc;
    SpiralToken public immutable spiral;
    SpiralToken public immutable titan;
    TwapOracle public immutable titanOracle;
    TwapOracle public immutable spiralOracle;

    uint256 public collateralRatio = 8_000; // 80% initial
    uint256 public lastCrRefresh;

    event Minted(address indexed user, uint256 spiralOut, uint256 usdcIn, uint256 titanBurned);
    event Redeemed(address indexed user, uint256 spiralBurned, uint256 usdcOut, uint256 titanMinted);
    event CollateralRatioUpdated(uint256 newCollateralRatio, uint256 spiralTwap);

    error ZeroAmount();
    error InvalidOraclePrice();
    error InsufficientTreasury();
    error CooldownActive();

    constructor(
        SpiralToken _usdcToken,
        SpiralToken _spiralToken,
        SpiralToken _titanToken,
        TwapOracle _titanTwapOracle,
        TwapOracle _spiralTwapOracle
    ) {
        usdc = _usdcToken;
        spiral = _spiralToken;
        titan = _titanToken;
        titanOracle = _titanTwapOracle;
        spiralOracle = _spiralTwapOracle;
        lastCrRefresh = block.timestamp;
    }

    function refreshCollateralRatio() external {
        if (block.timestamp < lastCrRefresh + CR_COOLDOWN) revert CooldownActive();

        uint256 spiralPrice = spiralOracle.twapPrice();
        if (spiralPrice > PEG_HIGH) {
            if (collateralRatio > MIN_CR) {
                collateralRatio = collateralRatio > MIN_CR + CR_STEP ? collateralRatio - CR_STEP : MIN_CR;
            }
        } else if (spiralPrice < PEG_LOW) {
            if (collateralRatio < MAX_CR) {
                collateralRatio = collateralRatio + CR_STEP < MAX_CR ? collateralRatio + CR_STEP : MAX_CR;
            }
        }

        lastCrRefresh = block.timestamp;
        emit CollateralRatioUpdated(collateralRatio, spiralPrice);
    }

    function mint(uint256 spiralAmount) external returns (uint256 usdcIn, uint256 titanIn) {
        if (spiralAmount == 0) revert ZeroAmount();

        uint256 titanPrice = titanOracle.twapPrice();
        if (titanPrice == 0) revert InvalidOraclePrice();

        usdcIn = (spiralAmount * collateralRatio) / BPS;
        uint256 titanUsd = spiralAmount - usdcIn;
        titanIn = titanUsd == 0 ? 0 : (titanUsd * WAD + titanPrice - 1) / titanPrice;

        if (usdcIn > 0) usdc.transferFrom(msg.sender, address(this), usdcIn);
        if (titanIn > 0) titan.burnFrom(msg.sender, titanIn);

        spiral.mint(msg.sender, spiralAmount);
        emit Minted(msg.sender, spiralAmount, usdcIn, titanIn);
    }

    function redeem(uint256 spiralAmount) external returns (uint256 usdcOut, uint256 titanOut) {
        if (spiralAmount == 0) revert ZeroAmount();

        uint256 titanPrice = titanOracle.twapPrice();
        if (titanPrice == 0) revert InvalidOraclePrice();

        usdcOut = (spiralAmount * collateralRatio) / BPS;
        if (usdc.balanceOf(address(this)) < usdcOut) revert InsufficientTreasury();

        uint256 titanUsd = spiralAmount - usdcOut;
        titanOut = titanUsd == 0 ? 0 : (titanUsd * WAD) / titanPrice;

        spiral.burnFrom(msg.sender, spiralAmount);
        if (usdcOut > 0) usdc.transfer(msg.sender, usdcOut);
        if (titanOut > 0) titan.mint(msg.sender, titanOut);

        emit Redeemed(msg.sender, spiralAmount, usdcOut, titanOut);
    }
}
