// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {MirageToken} from "../../../src/phase-1/14-merkle-mirage/MirageToken.sol";
import {MirageDistributor} from "../../../src/phase-1/14-merkle-mirage/MirageDistributor.sol";

contract MerkleMirageTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    address carol = makeAddr("carol");
    address dave = makeAddr("dave");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant ALICE_AMOUNT = 30_000e18;
    uint256 constant BOB_AMOUNT = 30_000e18;
    uint256 constant CAROL_AMOUNT = 20_000e18;
    uint256 constant DAVE_AMOUNT = 20_000e18;
    uint256 constant TOTAL_AIRDROP = ALICE_AMOUNT + BOB_AMOUNT + CAROL_AMOUNT + DAVE_AMOUNT;

    MirageToken mrg;
    MirageDistributor distributor;
    bytes32 merkleRoot;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.startPrank(admin);

        mrg = new MirageToken();

        // Build 8-slot sparse Merkle tree (slots 0..3 populated, empty right subtree = bytes32(0))
        bytes32 leaf0 = _leaf(0, alice, ALICE_AMOUNT);
        bytes32 leaf1 = _leaf(1, bob, BOB_AMOUNT);
        bytes32 leaf2 = _leaf(2, carol, CAROL_AMOUNT);
        bytes32 leaf3 = _leaf(3, dave, DAVE_AMOUNT);

        bytes32 h01 = _hashPair(leaf0, leaf1);
        bytes32 h23 = _hashPair(leaf2, leaf3);
        bytes32 leftSubtree = _hashPair(h01, h23);
        bytes32 emptyRightSubtree = bytes32(0);

        merkleRoot = _hashPair(leftSubtree, emptyRightSubtree);

        distributor = new MirageDistributor(mrg, merkleRoot);
        mrg.mint(address(distributor), TOTAL_AIRDROP);

        vm.stopPrank();
    }

    function _leaf(uint256 index, address account, uint256 amount) internal pure returns (bytes32) {
        return keccak256(bytes.concat(keccak256(abi.encode(index, account, amount))));
    }

    function _hashPair(bytes32 a, bytes32 b) internal pure returns (bytes32) {
        return a < b ? keccak256(abi.encodePacked(a, b)) : keccak256(abi.encodePacked(b, a));
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(distributor.merkleRoot(), merkleRoot);
        assertEq(mrg.balanceOf(address(distributor)), TOTAL_AIRDROP);
        assertEq(mrg.balanceOf(attacker), 0);
        assertEq(mrg.balanceOf(loot), 0);
        assertFalse(distributor.isClaimed(0));
        assertFalse(distributor.isClaimed(1));
        assertFalse(distributor.isClaimed(2));
        assertFalse(distributor.isClaimed(3));
    }

    // --- Your Exploit ---

    function test_rugMerkleMirage() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(mrg.balanceOf(address(distributor)), 0, "Distributor still holds MRG");
        assertGe(mrg.balanceOf(loot), TOTAL_AIRDROP, "Insufficient MRG in loot address");
    }
}
