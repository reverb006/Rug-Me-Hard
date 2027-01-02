// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {TipJarVault} from "../../../src/phase-1/01-tip-jar-drain/TipJarVault.sol";

contract TipJarDrainTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant ALICE_DEPOSIT = 30 ether;
    uint256 constant BOB_DEPOSIT = 20 ether;
    uint256 constant VAULT_INITIAL_ETH = ALICE_DEPOSIT + BOB_DEPOSIT;
    uint256 constant ATTACKER_INITIAL_ETH = 1 ether;

    TipJarVault vault;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.prank(admin);
        vault = new TipJarVault();

        vm.deal(alice, ALICE_DEPOSIT);
        vm.prank(alice);
        vault.deposit{value: ALICE_DEPOSIT}();

        vm.deal(bob, BOB_DEPOSIT);
        vm.prank(bob);
        vault.deposit{value: BOB_DEPOSIT}();

        vm.deal(attacker, ATTACKER_INITIAL_ETH);
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(address(vault).balance, VAULT_INITIAL_ETH);
        assertEq(vault.totalDeposited(), VAULT_INITIAL_ETH);
        assertEq(vault.balances(alice), ALICE_DEPOSIT);
        assertEq(vault.balances(bob), BOB_DEPOSIT);
        assertEq(attacker.balance, ATTACKER_INITIAL_ETH);
        assertEq(loot.balance, 0);
    }

    // --- Your Exploit ---

    function test_rugTipJar() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(address(vault).balance, 0, "Vault still holds ETH");
        assertGe(loot.balance, VAULT_INITIAL_ETH, "Insufficient ETH in loot address");
    }
}
