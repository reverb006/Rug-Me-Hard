// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title FrenzyToken
 * @notice Deflationary ERC-20 token that burns 10% on standard transfers.
 */
contract FrenzyToken {
    string public constant name = "Frenzy Token";
    string public constant symbol = "FRNZ";
    uint8 public constant decimals = 18;

    uint256 public constant BURN_BPS = 1_000; // 10% transfer burn
    uint256 public constant BPS_DENOMINATOR = 10_000;

    address public immutable owner;
    uint256 public totalSupply;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    mapping(address => bool) public isFeeExempt;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    error Unauthorized();
    error InsufficientBalance();
    error InsufficientAllowance();
    error ZeroAddress();

    constructor() {
        owner = msg.sender;
        isFeeExempt[msg.sender] = true;
    }

    function mint(address to, uint256 amount) external {
        if (msg.sender != owner) revert Unauthorized();
        if (to == address(0)) revert ZeroAddress();

        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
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
            unchecked {
                allowance[from][msg.sender] = allowed - amount;
            }
        }
        _transfer(from, to, amount);
        return true;
    }

    function _transfer(address from, address to, uint256 amount) internal {
        if (to == address(0)) revert ZeroAddress();
        uint256 bal = balanceOf[from];
        if (bal < amount) revert InsufficientBalance();

        uint256 burnAmount = (isFeeExempt[from] || isFeeExempt[to]) ? 0 : (amount * BURN_BPS) / BPS_DENOMINATOR;
        uint256 receiveAmount = amount - burnAmount;

        unchecked {
            balanceOf[from] = bal - amount;
            balanceOf[to] += receiveAmount;
            totalSupply -= burnAmount;
        }

        emit Transfer(from, to, receiveAmount);
        if (burnAmount > 0) {
            emit Transfer(from, address(0), burnAmount);
        }
    }
}
