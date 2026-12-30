// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {MirageToken} from "./MirageToken.sol";

/// @title MirageDistributor
/// @notice Merkle airdrop distributor supporting single claims and gas-saving batch multi-proof claims.
contract MirageDistributor {
    struct Claim {
        uint256 index;
        address account;
        uint256 amount;
    }

    MirageToken public immutable token;
    bytes32 public immutable merkleRoot;

    mapping(uint256 => uint256) private _claimedBitMap;

    event Claimed(uint256 indexed index, address indexed account, uint256 amount);

    error AlreadyClaimed();
    error InvalidProof();
    error InvalidMultiProof();
    error EmptyClaims();

    constructor(MirageToken _token, bytes32 _merkleRoot) {
        token = _token;
        merkleRoot = _merkleRoot;
    }

    function isClaimed(uint256 index) public view returns (bool) {
        uint256 wordIndex = index / 256;
        uint256 bitIndex = index % 256;
        uint256 word = _claimedBitMap[wordIndex];
        uint256 mask = (1 << bitIndex);
        return word & mask == mask;
    }

    function computeLeaf(uint256 index, address account, uint256 amount) public pure returns (bytes32) {
        return keccak256(bytes.concat(keccak256(abi.encode(index, account, amount))));
    }

    function claim(uint256 index, address account, uint256 amount, bytes32[] calldata proof) external {
        if (isClaimed(index)) revert AlreadyClaimed();

        bytes32 leaf = computeLeaf(index, account, amount);
        if (_processProof(proof, leaf) != merkleRoot) revert InvalidProof();

        _setClaimed(index);
        token.transfer(account, amount);

        emit Claimed(index, account, amount);
    }

    function multiClaim(Claim[] calldata claims, bytes32[] calldata proof, bool[] calldata proofFlags) external {
        uint256 len = claims.length;
        if (len == 0) revert EmptyClaims();

        bytes32[] memory leaves = new bytes32[](len);
        for (uint256 i = 0; i < len; i++) {
            if (isClaimed(claims[i].index)) revert AlreadyClaimed();
            leaves[i] = computeLeaf(claims[i].index, claims[i].account, claims[i].amount);
        }

        if (_processMultiProof(proof, proofFlags, leaves) != merkleRoot) {
            revert InvalidMultiProof();
        }

        for (uint256 i = 0; i < len; i++) {
            if (isClaimed(claims[i].index)) revert AlreadyClaimed();
            _setClaimed(claims[i].index);
            token.transfer(claims[i].account, claims[i].amount);
            emit Claimed(claims[i].index, claims[i].account, claims[i].amount);
        }
    }

    function _setClaimed(uint256 index) internal {
        uint256 wordIndex = index / 256;
        uint256 bitIndex = index % 256;
        _claimedBitMap[wordIndex] = _claimedBitMap[wordIndex] | (1 << bitIndex);
    }

    function _processProof(bytes32[] calldata proof, bytes32 leaf) internal pure returns (bytes32 computedHash) {
        computedHash = leaf;
        for (uint256 i = 0; i < proof.length; i++) {
            computedHash = _hashPair(computedHash, proof[i]);
        }
    }

    function _processMultiProof(bytes32[] calldata proof, bool[] calldata proofFlags, bytes32[] memory leaves)
        internal
        pure
        returns (bytes32)
    {
        uint256 leavesLen = leaves.length;
        uint256 totalHashes = proofFlags.length;

        if (totalHashes == 0 || leavesLen + proof.length - 1 != totalHashes) {
            revert InvalidMultiProof();
        }

        bytes32[] memory hashes = new bytes32[](totalHashes);
        uint256 leafPos = 0;
        uint256 hashPos = 0;
        uint256 proofPos = 0;

        for (uint256 i = 0; i < totalHashes; i++) {
            bytes32 a = leafPos < leavesLen ? leaves[leafPos++] : hashes[hashPos++];
            bytes32 b;
            if (proofFlags[i]) {
                b = leafPos < leavesLen ? leaves[leafPos++] : hashes[hashPos++];
            } else {
                b = proof[proofPos++];
            }
            hashes[i] = _hashPair(a, b);
        }

        return hashes[totalHashes - 1];
    }

    function _hashPair(bytes32 a, bytes32 b) internal pure returns (bytes32) {
        return a < b ? keccak256(abi.encodePacked(a, b)) : keccak256(abi.encodePacked(b, a));
    }
}
