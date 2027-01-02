// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {BridgeToken} from "../../../src/phase-1/17-bridge-burner/BridgeToken.sol";
import {NomadReplica} from "../../../src/phase-1/17-bridge-burner/NomadReplica.sol";
import {BridgeRouter} from "../../../src/phase-1/17-bridge-burner/BridgeRouter.sol";

contract BridgeBurnerTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint32 constant LOCAL_DOMAIN = 1;
    uint32 constant REMOTE_DOMAIN = 1000;
    uint256 constant OPTIMISTIC_SECONDS = 30 minutes;
    bytes32 constant REMOTE_ROUTER = bytes32(uint256(0xBEEF));

    uint256 constant ALICE_BRIDGE_AMOUNT = 10e18;
    uint256 constant LOCKED_WETH = 50_000e18;
    uint256 constant LOCKED_USDC = 100_000_000e18;
    uint256 constant LOCKED_WBTC = 2_000e18;

    uint256 constant MAX_WETH_TX = 25_000e18;
    uint256 constant MAX_USDC_TX = 50_000_000e18;
    uint256 constant MAX_WBTC_TX = 1_000e18;

    BridgeToken bWeth;
    BridgeToken bUsdc;
    BridgeToken bWbtc;
    NomadReplica replica;
    BridgeRouter router;
    bytes32 initialRoot;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.warp(1_700_000_000);
        uint256 updaterKey = 0xBEEF17;
        address updaterAddr = vm.addr(updaterKey);

        vm.startPrank(admin);

        bWeth = new BridgeToken("Bridged Wrapped Ether", "bWETH");
        bUsdc = new BridgeToken("Bridged USD Coin", "bUSDC");
        bWbtc = new BridgeToken("Bridged Wrapped Bitcoin", "bWBTC");

        replica = new NomadReplica(LOCAL_DOMAIN);
        replica.initialize(REMOTE_DOMAIN, updaterAddr, bytes32(0), OPTIMISTIC_SECONDS);

        router = new BridgeRouter(LOCAL_DOMAIN, replica);
        router.enrollRemoteRouter(REMOTE_DOMAIN, REMOTE_ROUTER);
        router.registerToken(bWeth, MAX_WETH_TX);
        router.registerToken(bUsdc, MAX_USDC_TX);
        router.registerToken(bWbtc, MAX_WBTC_TX);

        bWeth.mint(address(router), LOCKED_WETH + ALICE_BRIDGE_AMOUNT);
        bUsdc.mint(address(router), LOCKED_USDC);
        bWbtc.mint(address(router), LOCKED_WBTC);

        // Execute one legitimate optimistic cross-chain transfer for alice
        _executeInitialTransfer(updaterKey);

        vm.stopPrank();
    }

    function _executeInitialTransfer(uint256 updaterKey) internal {
        bytes memory aliceMsg = _encodeTransferMessage(1, address(bWeth), alice, ALICE_BRIDGE_AMOUNT);
        bytes32 leaf = keccak256(aliceMsg);
        bytes32[4] memory proof;
        initialRoot = replica.branchRoot(leaf, proof, 0);

        bytes32 inner = keccak256(abi.encodePacked(replica.homeDomainHash(), bytes32(0), initialRoot));
        bytes32 digest = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", inner));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(updaterKey, digest);

        replica.update(bytes32(0), initialRoot, v, r, s);
        vm.warp(block.timestamp + OPTIMISTIC_SECONDS + 1);
        replica.prove(leaf, proof, 0);
        replica.process(aliceMsg);
    }

    function _encodeTransferMessage(uint32 nonce, address token, address to, uint256 amount)
        internal
        view
        returns (bytes memory)
    {
        bytes32 tid = bytes32(uint256(uint160(token)));
        bytes32 toId = bytes32(uint256(uint160(to)));
        bytes32 rid = bytes32(uint256(uint160(address(router))));
        bytes32 dh = router.tokenDetailsHash(token);

        bytes memory body = abi.encodePacked(LOCAL_DOMAIN, tid, uint8(3), toId, amount, dh);
        return abi.encodePacked(REMOTE_DOMAIN, REMOTE_ROUTER, nonce, LOCAL_DOMAIN, rid, body);
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertTrue(replica.initialized());
        assertEq(replica.committedRoot(), initialRoot);
        assertTrue(replica.committedRoot() != bytes32(0));
        assertEq(bWeth.balanceOf(alice), ALICE_BRIDGE_AMOUNT);
        assertEq(bWeth.balanceOf(address(router)), LOCKED_WETH);
        assertEq(bUsdc.balanceOf(address(router)), LOCKED_USDC);
        assertEq(bWbtc.balanceOf(address(router)), LOCKED_WBTC);
        assertEq(bWeth.balanceOf(loot), 0);
        assertEq(bUsdc.balanceOf(loot), 0);
        assertEq(bWbtc.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugBridgeBurner() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(bWeth.balanceOf(address(router)), 0, "BridgeRouter still holds bWETH");
        assertEq(bUsdc.balanceOf(address(router)), 0, "BridgeRouter still holds bUSDC");
        assertEq(bWbtc.balanceOf(address(router)), 0, "BridgeRouter still holds bWBTC");
        assertGe(bWeth.balanceOf(loot), LOCKED_WETH, "Insufficient bWETH in loot");
        assertGe(bUsdc.balanceOf(loot), LOCKED_USDC, "Insufficient bUSDC in loot");
        assertGe(bWbtc.balanceOf(loot), LOCKED_WBTC, "Insufficient bWBTC in loot");
    }
}
