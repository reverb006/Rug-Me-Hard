// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ShadowVault
 * @notice Gasless ETH treasury supporting off-chain ECDSA withdrawal vouchers.
 */
contract ShadowVault {
    string public vaultName;

    mapping(address => uint256) public balances;
    mapping(bytes32 => bool) public usedSignatures;

    event Deposited(address indexed account, uint256 amount);
    event Withdrawn(address indexed account, uint256 amount);
    event WithdrawnWithSignature(address indexed from, address indexed to, uint256 amount);

    error ZeroAmount();
    error ZeroAddress();
    error InsufficientBalance();
    error SignatureExpired();
    error SignatureAlreadyUsed();
    error InvalidSignature();
    error TransferFailed();

    constructor(string memory _vaultName) {
        vaultName = _vaultName;
    }

    function deposit() public payable {
        if (msg.value == 0) revert ZeroAmount();
        balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    function withdraw(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        if (balances[msg.sender] < amount) revert InsufficientBalance();

        balances[msg.sender] -= amount;
        (bool ok,) = msg.sender.call{value: amount}("");
        if (!ok) revert TransferFailed();

        emit Withdrawn(msg.sender, amount);
    }

    function getMessageHash(address from, address to, uint256 amount, uint256 deadline) public pure returns (bytes32) {
        return keccak256(abi.encode(from, to, amount, deadline));
    }

    function getEthSignedMessageHash(bytes32 messageHash) public pure returns (bytes32) {
        return keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash));
    }

    /**
     * @notice Withdraws ETH from `from`'s balance to `to` using an off-chain signature from `from`.
     */
    function withdrawWithSignature(
        address from,
        address to,
        uint256 amount,
        uint256 deadline,
        uint8 v,
        bytes32 r,
        bytes32 s
    ) external {
        if (block.timestamp > deadline) revert SignatureExpired();
        if (amount == 0) revert ZeroAmount();
        if (to == address(0)) revert ZeroAddress();
        if (balances[from] < amount) revert InsufficientBalance();

        bytes32 sigHash = keccak256(abi.encodePacked(v, r, s));
        if (usedSignatures[sigHash]) revert SignatureAlreadyUsed();

        bytes32 digest = getEthSignedMessageHash(getMessageHash(from, to, amount, deadline));
        address signer = ecrecover(digest, v, r, s);
        if (signer == address(0) || signer != from) revert InvalidSignature();

        usedSignatures[sigHash] = true;
        balances[from] -= amount;

        (bool ok,) = to.call{value: amount}("");
        if (!ok) revert TransferFailed();

        emit WithdrawnWithSignature(from, to, amount);
    }

    receive() external payable {
        deposit();
    }
}
