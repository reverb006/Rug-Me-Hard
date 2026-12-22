// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TipJarVault
 * @notice A creator-tipping ETH vault with a per-withdrawal cap to discourage whale exits.
 */
contract TipJarVault {
    uint256 public constant MIN_DEPOSIT = 0.1 ether;
    uint256 public constant MAX_WITHDRAWAL = 5 ether;

    uint256 public totalDeposited;
    mapping(address => uint256) public balances;

    event Deposited(address indexed supporter, uint256 amount);
    event Tipped(address indexed from, address indexed creator, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);

    error BelowMinDeposit();
    error ZeroAmount();
    error ExceedsMaxWithdrawal();
    error InsufficientBalance();
    error InvalidCreator();
    error TransferFailed();

    /**
     * @notice Deposit ETH into the tip jar vault.
     */
    function deposit() public payable {
        if (msg.value < MIN_DEPOSIT) revert BelowMinDeposit();

        balances[msg.sender] += msg.value;
        totalDeposited += msg.value;

        emit Deposited(msg.sender, msg.value);
    }

    /**
     * @notice Tip a creator using your deposited vault balance.
     * @param creator The recipient creator address.
     * @param amount The amount of ETH to tip internally.
     */
    function tip(address creator, uint256 amount) external {
        if (creator == address(0) || creator == msg.sender) revert InvalidCreator();
        if (amount == 0) revert ZeroAmount();
        if (balances[msg.sender] < amount) revert InsufficientBalance();

        unchecked {
            balances[msg.sender] -= amount;
        }
        balances[creator] += amount;

        emit Tipped(msg.sender, creator, amount);
    }

    /**
     * @notice Withdraw ETH from the vault up to MAX_WITHDRAWAL per call.
     * @param amount The amount of ETH to withdraw.
     */
    function withdraw(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        if (amount > MAX_WITHDRAWAL) revert ExceedsMaxWithdrawal();
        if (balances[msg.sender] < amount) revert InsufficientBalance();

        (bool ok,) = msg.sender.call{value: amount}("");
        if (!ok) revert TransferFailed();

        // Gas optimization: balance already verified above
        unchecked {
            balances[msg.sender] -= amount;
        }
        totalDeposited -= amount;

        emit Withdrawn(msg.sender, amount);
    }

    receive() external payable {
        deposit();
    }
}
