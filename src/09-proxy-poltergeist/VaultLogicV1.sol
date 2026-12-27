// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title VaultLogicV1
/// @notice Implementation contract behind PoltergeistProxy managing ETH vault deposits and receipt tagging.
contract VaultLogicV1 {
    address private _reservedImpl;
    uint256 public latestReceiptId;
    address public vaultOwner;
    bool public initialized;

    mapping(address => uint256) public balances;

    uint256 public constant MIN_RECEIPT_DEPOSIT = 1 ether;

    event Initialized(address indexed owner);
    event Deposited(address indexed user, uint256 amount, uint256 receiptId);
    event Withdrawn(address indexed user, uint256 amount);
    event EmergencySwept(address indexed to, uint256 amount);

    error AlreadyInitialized();
    error OnlyVaultOwner();
    error ZeroAddress();
    error ZeroAmount();
    error MinimumDepositNotMet();
    error InvalidReceiptId();
    error InsufficientBalance();
    error EthTransferFailed();

    function initialize(address _vaultOwner) external {
        if (initialized) revert AlreadyInitialized();
        if (_vaultOwner == address(0)) revert ZeroAddress();

        vaultOwner = _vaultOwner;
        initialized = true;

        emit Initialized(_vaultOwner);
    }

    function deposit() external payable {
        if (msg.value == 0) revert ZeroAmount();
        balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value, 0);
    }

    function depositWithReceipt(uint256 receiptId) external payable {
        if (msg.value < MIN_RECEIPT_DEPOSIT) revert MinimumDepositNotMet();
        if (receiptId == 0) revert InvalidReceiptId();

        latestReceiptId = receiptId;
        balances[msg.sender] += msg.value;

        emit Deposited(msg.sender, msg.value, receiptId);
    }

    function withdraw(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        if (balances[msg.sender] < amount) revert InsufficientBalance();

        balances[msg.sender] -= amount;

        (bool ok,) = msg.sender.call{value: amount}("");
        if (!ok) revert EthTransferFailed();

        emit Withdrawn(msg.sender, amount);
    }

    function emergencySweep(address to) external {
        if (msg.sender != vaultOwner) revert OnlyVaultOwner();
        if (to == address(0)) revert ZeroAddress();

        uint256 amount = address(this).balance;
        (bool ok,) = to.call{value: amount}("");
        if (!ok) revert EthTransferFailed();

        emit EmergencySwept(to, amount);
    }
}
