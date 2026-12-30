// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {CurveETH} from "./CurveETH.sol";

/// @title CurveballPool
/// @notice Two-asset StableSwap AMM pairing native ETH (coin 0) with CurveETH cETH (coin 1).
contract CurveballPool {
    uint256 public constant WAD = 1e18;
    uint256 public constant A = 100;
    uint256 public constant FEE_DENOMINATOR = 10_000;
    uint256 public constant SWAP_FEE = 4; // 0.04%

    CurveETH public immutable cEth;

    uint256[2] public balances;
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;

    uint256 private _addLock = 1;
    uint256 private _removeLock = 1;
    uint256 private _exchangeLock = 1;

    event AddLiquidity(address indexed provider, uint256 ethAmount, uint256 cEthAmount, uint256 lpMinted);
    event RemoveLiquidity(address indexed provider, uint256 ethAmount, uint256 cEthAmount, uint256 lpBurned);
    event Exchange(address indexed trader, uint256 soldId, uint256 tokensSold, uint256 boughtId, uint256 tokensBought);

    error Reentrancy();
    error InvalidEthAmount();
    error ZeroAmount();
    error InvalidDeposit();
    error InsufficientLP();
    error InvalidCoinIndex();
    error SlippageExceeded();
    error EthTransferFailed();

    modifier nonReentrantAdd() {
        if (_addLock != 1) revert Reentrancy();
        _addLock = 2;
        _;
        _addLock = 1;
    }

    modifier nonReentrantRemove() {
        if (_removeLock != 1) revert Reentrancy();
        _removeLock = 2;
        _;
        _removeLock = 1;
    }

    modifier nonReentrantExchange() {
        if (_exchangeLock != 1) revert Reentrancy();
        _exchangeLock = 2;
        _;
        _exchangeLock = 1;
    }

    constructor(CurveETH _cEth) {
        cEth = _cEth;
    }

    function getD(uint256 x, uint256 y) public pure returns (uint256) {
        uint256 sum = x + y;
        if (sum == 0 || x == 0 || y == 0) return 0;

        uint256 d = sum;
        uint256 ann = A * 4;

        for (uint256 i = 0; i < 255; i++) {
            uint256 dp = (d * d) / (x * 2);
            dp = (dp * d) / (y * 2);
            uint256 dPrev = d;
            d = ((ann * sum + dp * 2) * d) / ((ann - 1) * d + 3 * dp);

            if (d > dPrev) {
                if (d - dPrev <= 1) break;
            } else {
                if (dPrev - d <= 1) break;
            }
        }

        return d;
    }

    function getY(uint256 xNew, uint256 d) public pure returns (uint256) {
        uint256 ann = A * 4;
        uint256 c = (d * d) / (xNew * 2);
        c = (c * d) / (ann * 2);
        uint256 b = xNew + d / ann;

        uint256 y = d;
        for (uint256 i = 0; i < 255; i++) {
            uint256 yPrev = y;
            y = (y * y + c) / (2 * y + b - d);

            if (y > yPrev) {
                if (y - yPrev <= 1) break;
            } else {
                if (yPrev - y <= 1) break;
            }
        }

        return y;
    }

    function getVirtualPrice() external view returns (uint256) {
        if (totalSupply == 0) return WAD;
        uint256 d = getD(balances[0], balances[1]);
        return (d * WAD) / totalSupply;
    }

    function addLiquidity(uint256[2] calldata amounts, uint256 minMintAmount)
        external
        payable
        nonReentrantAdd
        returns (uint256 mintAmount)
    {
        if (msg.value != amounts[0]) revert InvalidEthAmount();
        if (amounts[0] == 0 && amounts[1] == 0) revert ZeroAmount();

        if (amounts[1] > 0) {
            cEth.transferFrom(msg.sender, address(this), amounts[1]);
        }

        uint256 supply = totalSupply;
        if (supply == 0) {
            if (amounts[0] == 0 || amounts[1] == 0) revert InvalidDeposit();
            balances[0] = amounts[0];
            balances[1] = amounts[1];
            mintAmount = getD(balances[0], balances[1]);
        } else {
            uint256 d0 = getD(balances[0], balances[1]);
            uint256 newBal0 = balances[0] + amounts[0];
            uint256 newBal1 = balances[1] + amounts[1];
            uint256 d1 = getD(newBal0, newBal1);
            if (d1 <= d0) revert InvalidDeposit();

            balances[0] = newBal0;
            balances[1] = newBal1;
            mintAmount = (supply * (d1 - d0)) / d0;
        }

        if (mintAmount < minMintAmount) revert SlippageExceeded();

        balanceOf[msg.sender] += mintAmount;
        totalSupply += mintAmount;

        emit AddLiquidity(msg.sender, amounts[0], amounts[1], mintAmount);
    }

    function removeLiquidity(uint256 lpAmount, uint256[2] calldata minAmounts)
        external
        nonReentrantRemove
        returns (uint256[2] memory amounts)
    {
        if (lpAmount == 0) revert ZeroAmount();
        if (balanceOf[msg.sender] < lpAmount) revert InsufficientLP();

        uint256 supply = totalSupply;

        for (uint256 i = 0; i < 2; i++) {
            uint256 value = (balances[i] * lpAmount) / supply;
            if (value < minAmounts[i]) revert SlippageExceeded();

            balances[i] -= value;
            amounts[i] = value;

            if (i == 0) {
                (bool ok,) = msg.sender.call{value: value}("");
                if (!ok) revert EthTransferFailed();
            } else {
                cEth.transfer(msg.sender, value);
            }
        }

        balanceOf[msg.sender] -= lpAmount;
        totalSupply -= lpAmount;

        emit RemoveLiquidity(msg.sender, amounts[0], amounts[1], lpAmount);
    }

    function exchange(uint256 i, uint256 j, uint256 dx, uint256 minDy)
        external
        payable
        nonReentrantExchange
        returns (uint256 dy)
    {
        if (i == j || i > 1 || j > 1) revert InvalidCoinIndex();
        if (dx == 0) revert ZeroAmount();

        if (i == 0) {
            if (msg.value != dx) revert InvalidEthAmount();
        } else {
            if (msg.value != 0) revert InvalidEthAmount();
            cEth.transferFrom(msg.sender, address(this), dx);
        }

        uint256 d = getD(balances[0], balances[1]);
        uint256 xNew = balances[i] + dx;
        uint256 yNew = getY(xNew, d);

        uint256 rawDy = balances[j] - yNew - 1;
        uint256 fee = (rawDy * SWAP_FEE) / FEE_DENOMINATOR;
        dy = rawDy - fee;
        if (dy < minDy) revert SlippageExceeded();

        balances[i] = xNew;
        balances[j] -= dy;

        if (j == 0) {
            (bool ok,) = msg.sender.call{value: dy}("");
            if (!ok) revert EthTransferFailed();
        } else {
            cEth.transfer(msg.sender, dy);
        }

        emit Exchange(msg.sender, i, dx, j, dy);
    }
}
