// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {SyndicateToken} from "./SyndicateToken.sol";

/// @title CrashSwapPool
/// @notice Constant-product DEX (0.3% fee) trading TUNA against sUSDC at live market prices.
contract CrashSwapPool {
    SyndicateToken public immutable tuna;
    SyndicateToken public immutable susdc;

    uint256 public reserveTuna;
    uint256 public reserveSusdc;

    bool private _locked;

    event LiquiditySeeded(uint256 tunaAmount, uint256 susdcAmount);
    event Swapped(address indexed trader, address indexed tokenIn, uint256 amountIn, uint256 amountOut);

    error Reentrant();
    error ZeroAmount();
    error AlreadyInitialized();
    error NotInitialized();
    error SlippageExceeded();

    modifier nonReentrant() {
        if (_locked) revert Reentrant();
        _locked = true;
        _;
        _locked = false;
    }

    constructor(SyndicateToken _tuna, SyndicateToken _susdc) {
        tuna = _tuna;
        susdc = _susdc;
    }

    function initLiquidity(uint256 tunaAmount, uint256 susdcAmount) external nonReentrant {
        if (reserveTuna != 0 || reserveSusdc != 0) revert AlreadyInitialized();
        if (tunaAmount == 0 || susdcAmount == 0) revert ZeroAmount();

        tuna.transferFrom(msg.sender, address(this), tunaAmount);
        susdc.transferFrom(msg.sender, address(this), susdcAmount);

        reserveTuna = tunaAmount;
        reserveSusdc = susdcAmount;

        emit LiquiditySeeded(tunaAmount, susdcAmount);
    }

    function getAmountOut(uint256 amountIn, uint256 reserveIn, uint256 reserveOut) public pure returns (uint256) {
        if (amountIn == 0 || reserveIn == 0 || reserveOut == 0) return 0;
        uint256 amountInWithFee = amountIn * 997;
        return (amountInWithFee * reserveOut) / (reserveIn * 1000 + amountInWithFee);
    }

    function swapSusdcForTuna(uint256 susdcIn, uint256 minTunaOut) external nonReentrant returns (uint256 tunaOut) {
        if (reserveTuna == 0) revert NotInitialized();
        if (susdcIn == 0) revert ZeroAmount();

        tunaOut = getAmountOut(susdcIn, reserveSusdc, reserveTuna);
        if (tunaOut < minTunaOut) revert SlippageExceeded();

        susdc.transferFrom(msg.sender, address(this), susdcIn);
        reserveSusdc += susdcIn;
        reserveTuna -= tunaOut;

        tuna.transfer(msg.sender, tunaOut);
        emit Swapped(msg.sender, address(susdc), susdcIn, tunaOut);
    }

    function swapTunaForSusdc(uint256 tunaIn, uint256 minSusdcOut) external nonReentrant returns (uint256 susdcOut) {
        if (reserveTuna == 0) revert NotInitialized();
        if (tunaIn == 0) revert ZeroAmount();

        susdcOut = getAmountOut(tunaIn, reserveTuna, reserveSusdc);
        if (susdcOut < minSusdcOut) revert SlippageExceeded();

        tuna.transferFrom(msg.sender, address(this), tunaIn);
        reserveTuna += tunaIn;
        reserveSusdc -= susdcOut;

        susdc.transfer(msg.sender, susdcOut);
        emit Swapped(msg.sender, address(tuna), tunaIn, susdcOut);
    }
}
