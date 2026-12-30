// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20Token} from "./ERC20Token.sol";

/**
 * @title PaperSwapPool
 * @notice Constant-product AMM (x * y = k) for the PAPER / rUSDC trading pair with a 0.3% swap fee.
 */
contract PaperSwapPool {
    uint256 public constant FEE_NUMERATOR = 997;
    uint256 public constant FEE_DENOMINATOR = 1000;

    ERC20Token public immutable paper;
    ERC20Token public immutable usdc;

    uint256 public reservePaper;
    uint256 public reserveUsdc;

    event LiquidityAdded(address indexed provider, uint256 amountPaper, uint256 amountUsdc);
    event Swapped(address indexed trader, address indexed tokenIn, uint256 amountIn, uint256 amountOut);

    error InvalidToken();
    error ZeroAmount();
    error InsufficientLiquidity();
    error SlippageExceeded();

    constructor(ERC20Token _paper, ERC20Token _usdc) {
        paper = _paper;
        usdc = _usdc;
    }

    function getReserves() external view returns (uint256 _reservePaper, uint256 _reserveUsdc) {
        return (reservePaper, reserveUsdc);
    }

    function addLiquidity(uint256 amountPaper, uint256 amountUsdc) external {
        if (amountPaper == 0 || amountUsdc == 0) revert ZeroAmount();

        paper.transferFrom(msg.sender, address(this), amountPaper);
        usdc.transferFrom(msg.sender, address(this), amountUsdc);

        reservePaper += amountPaper;
        reserveUsdc += amountUsdc;

        emit LiquidityAdded(msg.sender, amountPaper, amountUsdc);
    }

    function getAmountOut(address tokenIn, uint256 amountIn) public view returns (uint256 amountOut) {
        if (amountIn == 0) revert ZeroAmount();

        uint256 reserveIn;
        uint256 reserveOut;

        if (tokenIn == address(paper)) {
            reserveIn = reservePaper;
            reserveOut = reserveUsdc;
        } else if (tokenIn == address(usdc)) {
            reserveIn = reserveUsdc;
            reserveOut = reservePaper;
        } else {
            revert InvalidToken();
        }

        if (reserveIn == 0 || reserveOut == 0) revert InsufficientLiquidity();

        uint256 amountInWithFee = amountIn * FEE_NUMERATOR;
        uint256 numerator = amountInWithFee * reserveOut;
        uint256 denominator = (reserveIn * FEE_DENOMINATOR) + amountInWithFee;

        amountOut = numerator / denominator;
    }

    function swap(address tokenIn, uint256 amountIn, uint256 minAmountOut) external returns (uint256 amountOut) {
        amountOut = getAmountOut(tokenIn, amountIn);
        if (amountOut < minAmountOut) revert SlippageExceeded();

        if (tokenIn == address(paper)) {
            paper.transferFrom(msg.sender, address(this), amountIn);
            usdc.transfer(msg.sender, amountOut);

            reservePaper += amountIn;
            reserveUsdc -= amountOut;
        } else {
            usdc.transferFrom(msg.sender, address(this), amountIn);
            paper.transfer(msg.sender, amountOut);

            reserveUsdc += amountIn;
            reservePaper -= amountOut;
        }

        emit Swapped(msg.sender, tokenIn, amountIn, amountOut);
    }
}
