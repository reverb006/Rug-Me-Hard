// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {BridgeToken} from "./BridgeToken.sol";
import {NomadReplica, IBridgeRecipient} from "./NomadReplica.sol";

/// @title BridgeRouter
/// @notice Canonical token bridge custodian that releases locked tokens upon receiving
///         authenticated cross-chain transfer envelopes from NomadReplica.
contract BridgeRouter is IBridgeRecipient {
    uint8 public constant ACTION_TRANSFER = 3;
    uint256 public constant TRANSFER_BODY_LEN = 133;

    address public immutable owner;
    uint32 public immutable localDomain;
    NomadReplica public immutable replica;

    mapping(uint32 => bytes32) public remotes;
    mapping(address => bool) public supportedToken;
    mapping(address => bytes32) public tokenDetailsHash;
    mapping(address => uint256) public maxSingleTransfer;

    event RemoteRouterEnrolled(uint32 indexed domain, bytes32 router);
    event TokenRegistered(address indexed token, bytes32 detailsHash, uint256 maxSingleTransfer);
    event Receive(uint32 indexed origin, uint32 indexed nonce, address indexed token, address to, uint256 amount);

    error OnlyOwner();
    error OnlyReplica();
    error UnknownRemoteRouter();
    error InvalidBodyLength();
    error UnsupportedTokenDomain();
    error UnsupportedAction();
    error UnsupportedToken();
    error InvalidDetailsHash();
    error InvalidTransferAmount();
    error ZeroAddress();

    constructor(uint32 _localDomain, NomadReplica _replica) {
        owner = msg.sender;
        localDomain = _localDomain;
        replica = _replica;
    }

    function enrollRemoteRouter(uint32 domain, bytes32 router) external {
        if (msg.sender != owner) revert OnlyOwner();
        remotes[domain] = router;
        emit RemoteRouterEnrolled(domain, router);
    }

    function registerToken(BridgeToken token, uint256 _maxSingleTransfer) external {
        if (msg.sender != owner) revert OnlyOwner();
        address tokenAddr = address(token);
        if (tokenAddr == address(0)) revert ZeroAddress();

        bytes32 detailsHash = computeDetailsHash(token.name(), token.symbol(), token.decimals());
        supportedToken[tokenAddr] = true;
        tokenDetailsHash[tokenAddr] = detailsHash;
        maxSingleTransfer[tokenAddr] = _maxSingleTransfer;

        emit TokenRegistered(tokenAddr, detailsHash, _maxSingleTransfer);
    }

    function computeDetailsHash(string memory name, string memory symbol, uint8 decimals)
        public
        pure
        returns (bytes32)
    {
        return keccak256(abi.encodePacked(name, symbol, decimals));
    }

    function handle(uint32 origin, uint32 nonce, bytes32 sender, bytes calldata body) external {
        if (msg.sender != address(replica)) revert OnlyReplica();
        if (remotes[origin] == bytes32(0) || remotes[origin] != sender) revert UnknownRemoteRouter();
        if (body.length != TRANSFER_BODY_LEN) revert InvalidBodyLength();

        uint32 tokenDomain = uint32(bytes4(body[0:4]));
        bytes32 tokenId = bytes32(body[4:36]);
        uint8 actionType = uint8(body[36]);
        bytes32 toBytes = bytes32(body[37:69]);
        uint256 amount = uint256(bytes32(body[69:101]));
        bytes32 detailsHash = bytes32(body[101:133]);

        if (tokenDomain != localDomain) revert UnsupportedTokenDomain();
        if (actionType != ACTION_TRANSFER) revert UnsupportedAction();

        address tokenAddr = address(uint160(uint256(tokenId)));
        if (!supportedToken[tokenAddr]) revert UnsupportedToken();
        if (detailsHash != tokenDetailsHash[tokenAddr]) revert InvalidDetailsHash();
        if (amount == 0 || amount > maxSingleTransfer[tokenAddr]) revert InvalidTransferAmount();

        address to = address(uint160(uint256(toBytes)));
        if (to == address(0)) revert ZeroAddress();

        BridgeToken(tokenAddr).transfer(to, amount);
        emit Receive(origin, nonce, tokenAddr, to, amount);
    }
}
