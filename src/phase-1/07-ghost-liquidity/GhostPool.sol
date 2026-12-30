// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {GhostETH} from "./GhostETH.sol";

/// @title GhostPool
/// @notice Curve-style 1:1 ETH / gETH liquidity pool issuing gLP shares and exposing getVirtualPrice().
contract GhostPool {
    string public constant name = "Ghost ETH LP";
    string public constant symbol = "gLP";
    uint8 public constant decimals = 18;

    GhostETH public immutable geth;

    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    bool private _locked;

    event LiquidityAdded(address indexed provider, uint256 ethAmount, uint256 gethAmount, uint256 lpMinted);
    event LiquidityRemoved(address indexed provider, uint256 lpBurned, uint256 ethOut, uint256 gethOut);
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    error Reentrant();
    error ZeroAmount();
    error ZeroAddress();
    error InsufficientBalance();
    error InsufficientAllowance();
    error EthTransferFailed();

    modifier nonReentrant() {
        if (_locked) revert Reentrant();
        _locked = true;
        _;
        _locked = false;
    }

    constructor(GhostETH _geth) {
        geth = _geth;
    }

    function addLiquidity(uint256 gethAmount) external payable nonReentrant returns (uint256 lpMinted) {
        uint256 totalAdded = msg.value + gethAmount;
        if (totalAdded == 0) revert ZeroAmount();

        uint256 prevEth = address(this).balance - msg.value;
        uint256 prevGeth = geth.balanceOf(address(this));

        if (gethAmount > 0) {
            geth.transferFrom(msg.sender, address(this), gethAmount);
        }

        if (totalSupply == 0) {
            lpMinted = totalAdded;
        } else {
            lpMinted = (totalAdded * totalSupply) / (prevEth + prevGeth);
        }

        if (lpMinted == 0) revert ZeroAmount();

        totalSupply += lpMinted;
        balanceOf[msg.sender] += lpMinted;

        emit Transfer(address(0), msg.sender, lpMinted);
        emit LiquidityAdded(msg.sender, msg.value, gethAmount, lpMinted);
    }

    function removeLiquidity(uint256 lpAmount) external nonReentrant returns (uint256 ethOut, uint256 gethOut) {
        if (lpAmount == 0) revert ZeroAmount();
        if (balanceOf[msg.sender] < lpAmount) revert InsufficientBalance();

        ethOut = (address(this).balance * lpAmount) / totalSupply;
        gethOut = (geth.balanceOf(address(this)) * lpAmount) / totalSupply;

        balanceOf[msg.sender] -= lpAmount;
        totalSupply -= lpAmount;
        emit Transfer(msg.sender, address(0), lpAmount);

        if (ethOut > 0) {
            (bool ok,) = msg.sender.call{value: ethOut}("");
            if (!ok) revert EthTransferFailed();
        }

        if (gethOut > 0) {
            geth.transfer(msg.sender, gethOut);
        }

        emit LiquidityRemoved(msg.sender, lpAmount, ethOut, gethOut);
    }

    function getVirtualPrice() external view returns (uint256) {
        if (totalSupply == 0) return 1e18;
        uint256 totalAssets = address(this).balance + geth.balanceOf(address(this));
        return (totalAssets * 1e18) / totalSupply;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 allowed = allowance[from][msg.sender];
        if (allowed != type(uint256).max) {
            if (allowed < amount) revert InsufficientAllowance();
            allowance[from][msg.sender] = allowed - amount;
        }
        _transfer(from, to, amount);
        return true;
    }

    function _transfer(address from, address to, uint256 amount) internal {
        if (to == address(0)) revert ZeroAddress();
        if (balanceOf[from] < amount) revert InsufficientBalance();

        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
    }
}
