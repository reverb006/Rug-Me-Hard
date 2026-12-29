// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IBridgeRecipient {
    function handle(uint32 origin, uint32 nonce, bytes32 sender, bytes calldata body) external;
}

/// @title NomadReplica
/// @notice Optimistic cross-chain message replica verifying updater-signed Merkle roots
///         after an optimistic dispute window before dispatching verified messages.
contract NomadReplica {
    uint256 public constant TREE_DEPTH = 4;
    bytes32 public constant LEGACY_STATUS_PROVEN = bytes32(uint256(1));
    bytes32 public constant LEGACY_STATUS_PROCESSED = bytes32(uint256(2));
    uint256 private constant SECP256K1_HALF_N = 0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0;

    address public immutable owner;
    uint32 public immutable localDomain;

    uint32 public remoteDomain;
    address public updater;
    bytes32 public committedRoot;
    uint256 public optimisticSeconds;
    bool public initialized;

    mapping(bytes32 => bytes32) public messages;
    mapping(bytes32 => uint256) public confirmAt;

    event Initialized(uint32 remoteDomain, address updater, bytes32 committedRoot, uint256 optimisticSeconds);
    event Update(uint32 indexed homeDomain, bytes32 indexed oldRoot, bytes32 indexed newRoot);
    event MessageProven(bytes32 indexed leaf, bytes32 indexed root);
    event Process(bytes32 indexed messageHash, bool success);

    error OnlyOwner();
    error AlreadyInitialized();
    error NotInitialized();
    error InvalidUpdater();
    error InvalidRoot();
    error InvalidUpdaterSignature();
    error AlreadyProvenOrProcessed();
    error UnknownRoot();
    error InvalidMessageLength();
    error WrongOriginDomain();
    error WrongDestinationDomain();
    error InvalidRecipient();
    error UnacceptableRoot();

    constructor(uint32 _localDomain) {
        owner = msg.sender;
        localDomain = _localDomain;
    }

    function initialize(uint32 _remoteDomain, address _updater, bytes32 _committedRoot, uint256 _optimisticSeconds)
        external
    {
        if (msg.sender != owner) revert OnlyOwner();
        if (initialized) revert AlreadyInitialized();
        if (_updater == address(0)) revert InvalidUpdater();

        initialized = true;
        remoteDomain = _remoteDomain;
        updater = _updater;
        committedRoot = _committedRoot;
        confirmAt[_committedRoot] = 1;
        optimisticSeconds = _optimisticSeconds;

        emit Initialized(_remoteDomain, _updater, _committedRoot, _optimisticSeconds);
    }

    function homeDomainHash() public view returns (bytes32) {
        return keccak256(abi.encodePacked(remoteDomain, "NOMAD"));
    }

    function update(bytes32 oldRoot, bytes32 newRoot, uint8 v, bytes32 r, bytes32 s) external {
        if (!initialized) revert NotInitialized();
        if (oldRoot != committedRoot || newRoot == bytes32(0)) revert InvalidRoot();
        if (v != 27 && v != 28) revert InvalidUpdaterSignature();
        if (uint256(s) > SECP256K1_HALF_N) revert InvalidUpdaterSignature();

        bytes32 inner = keccak256(abi.encodePacked(homeDomainHash(), oldRoot, newRoot));
        bytes32 digest = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", inner));
        address signer = ecrecover(digest, v, r, s);
        if (signer == address(0) || signer != updater) revert InvalidUpdaterSignature();

        committedRoot = newRoot;
        confirmAt[newRoot] = block.timestamp + optimisticSeconds;

        emit Update(remoteDomain, oldRoot, newRoot);
    }

    function branchRoot(bytes32 leaf, bytes32[4] calldata proof, uint256 index) public pure returns (bytes32 current) {
        current = leaf;
        for (uint256 i = 0; i < TREE_DEPTH; i++) {
            if ((index >> i) & 1 == 1) {
                current = keccak256(abi.encodePacked(proof[i], current));
            } else {
                current = keccak256(abi.encodePacked(current, proof[i]));
            }
        }
    }

    function prove(bytes32 leaf, bytes32[4] calldata proof, uint256 index) public returns (bool) {
        if (!initialized) revert NotInitialized();
        if (messages[leaf] != bytes32(0)) revert AlreadyProvenOrProcessed();

        bytes32 root = branchRoot(leaf, proof, index);
        if (confirmAt[root] == 0) revert UnknownRoot();

        messages[leaf] = root;
        emit MessageProven(leaf, root);
        return true;
    }

    function acceptableRoot(bytes32 root) public view returns (bool) {
        if (root == LEGACY_STATUS_PROVEN) return true;
        if (root == LEGACY_STATUS_PROCESSED) return false;

        uint256 time = confirmAt[root];
        if (time == 0) return false;
        return block.timestamp >= time;
    }

    function process(bytes calldata message) external returns (bool) {
        if (!initialized) revert NotInitialized();
        if (message.length < 76) revert InvalidMessageLength();

        uint32 origin = uint32(bytes4(message[0:4]));
        bytes32 sender = bytes32(message[4:36]);
        uint32 nonce = uint32(bytes4(message[36:40]));
        uint32 destination = uint32(bytes4(message[40:44]));
        bytes32 recipient = bytes32(message[44:76]);
        bytes calldata body = message[76:];

        if (origin != remoteDomain) revert WrongOriginDomain();
        if (destination != localDomain) revert WrongDestinationDomain();

        address recipientAddr = address(uint160(uint256(recipient)));
        if (recipientAddr == address(0)) revert InvalidRecipient();

        bytes32 msgHash = keccak256(message);
        if (!acceptableRoot(messages[msgHash])) revert UnacceptableRoot();

        messages[msgHash] = LEGACY_STATUS_PROCESSED;
        IBridgeRecipient(recipientAddr).handle(origin, nonce, sender, body);

        emit Process(msgHash, true);
        return true;
    }
}
