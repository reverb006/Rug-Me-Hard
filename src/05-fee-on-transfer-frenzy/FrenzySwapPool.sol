// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {FrenzyToken} from "./FrenzyToken.sol";

/**
 * @title FrenzySwapPool
 * @notice Constant-product AMM (x * y = k) for the FRNZ / ETH trading pair with a 0.3% swap fee.
 */
contract FrenzySwapPool {
    uint256 public constant FEE_NUMERATOR = 997;
    uint256 public constant FEE_DENOMINATOR = 1000;

    FrenzyToken public immutable frenzy;

    uint256 public reserveFrnz;
    uint256 public reserveEth;
    bool public initialized;

    uint256 private locked = 1;

    event LiquidityInitialized(address indexed provider, uint256 amountFrnz, uint256 amountEth);
    event SwappedEthForToken(address indexed trader, uint256 ethIn, uint256 tokenOut);
    event SwappedTokenForEth(address indexed trader, uint256 tokenIn, uint256 ethOut);
    event Synced(uint256 reserveFrnz, uint256 reserveEth);

    error Reentrancy();
    error AlreadyInitialized();
    error NotInitialized();
    error ZeroAmount();
    error InsufficientLiquidity();
    error SlippageExceeded();
    error TransferFailed();

    modifier nonReentrant() {
        if (locked != 1) revert Reentrancy();
        locked = 2;
        _;
        locked = 1;
    }

    constructor(FrenzyToken _frenzy) {
        frenzy = _frenzy;
    }

    function initLiquidity(uint256 amountFrnz) external payable nonReentrant {
        if (initialized) revert AlreadyInitialized();
        if (amountFrnz == 0 || msg.value == 0) revert ZeroAmount();

        initialized = true;
        frenzy.transferFrom(msg.sender, address(this), amountFrnz);

        reserveFrnz = amountFrnz;
        reserveEth = msg.value;

        emit LiquidityInitialized(msg.sender, amountFrnz, msg.value);
    }

    function getReserves() external view returns (uint256 _reserveFrnz, uint256 _reserveEth) {
        return (reserveFrnz, reserveEth);
    }

    function getAmountOut(uint256 amountIn, uint256 reserveIn, uint256 reserveOut) public pure returns (uint256) {
        if (amountIn == 0) revert ZeroAmount();
        if (reserveIn == 0 || reserveOut == 0) revert InsufficientLiquidity();

        uint256 amountInWithFee = amountIn * FEE_NUMERATOR;
        uint256 numerator = amountInWithFee * reserveOut;
        uint256 denominator = (reserveIn * FEE_DENOMINATOR) + amountInWithFee;

        return numerator / denominator;
    }

    function swapEthForToken(uint256 minTokenOut) external payable nonReentrant returns (uint256 tokenOut) {
        if (!initialized) revert NotInitialized();
        if (msg.value == 0) revert ZeroAmount();

        tokenOut = getAmountOut(msg.value, reserveEth, reserveFrnz);
        if (tokenOut < minTokenOut) revert SlippageExceeded();

        reserveEth += msg.value;
        reserveFrnz -= tokenOut;

        frenzy.transfer(msg.sender, tokenOut);

        emit SwappedEthForToken(msg.sender, msg.value, tokenOut);
    }

    function swapTokenForEth(uint256 amountIn, uint256 minEthOut) external nonReentrant returns (uint256 ethOut) {
        if (!initialized) revert NotInitialized();
        if (amountIn == 0) revert ZeroAmount();

        ethOut = getAmountOut(amountIn, reserveFrnz, reserveEth);
        if (ethOut < minEthOut) revert SlippageExceeded();

        frenzy.transferFrom(msg.sender, address(this), amountIn);

        reserveFrnz += amountIn;
        reserveEth -= ethOut;

        (bool ok,) = msg.sender.call{value: ethOut}("");
        if (!ok) revert TransferFailed();

        emit SwappedTokenForEth(msg.sender, amountIn, ethOut);
    }

    function sync() external nonReentrant {
        reserveFrnz = frenzy.balanceOf(address(this));
        reserveEth = address(this).balance;

        emit Synced(reserveFrnz, reserveEth);
    }
}
