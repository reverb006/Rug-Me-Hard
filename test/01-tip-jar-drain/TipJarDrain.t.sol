// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {TipJarVault} from "../../src/01-tip-jar-drain/TipJarVault.sol";

contract TipJarDrainChallenge is Test {
    address deployer = makeAddr("deployer");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    address player = makeAddr("player");
    address recovery = makeAddr("recovery");

    uint256 constant ALICE_DEPOSIT = 30 ether;
    uint256 constant BOB_DEPOSIT = 20 ether;
    uint256 constant VAULT_INITIAL_ETH_BALANCE = ALICE_DEPOSIT + BOB_DEPOSIT;
    uint256 constant PLAYER_INITIAL_ETH_BALANCE = 1 ether;

    TipJarVault vault;

    modifier checkSolvedByPlayer() {
        vm.startPrank(player, player);
        _;
        vm.stopPrank();
        _isSolved();
    }

    /**
     * SETS UP CHALLENGE - DO NOT TOUCH
     */
    function setUp() public {
        vm.prank(deployer);
        vault = new TipJarVault();

        // Supporters fund the tip jar vault
        vm.deal(alice, ALICE_DEPOSIT);
        vm.prank(alice);
        vault.deposit{value: ALICE_DEPOSIT}();

        vm.deal(bob, BOB_DEPOSIT);
        vm.prank(bob);
        vault.deposit{value: BOB_DEPOSIT}();

        // Player starts with 1 ETH
        vm.deal(player, PLAYER_INITIAL_ETH_BALANCE);
    }

    /**
     * VALIDATES INITIAL CONDITIONS - DO NOT TOUCH
     */
    function test_assertInitialState() public view {
        assertEq(address(vault).balance, VAULT_INITIAL_ETH_BALANCE);
        assertEq(vault.totalDeposited(), VAULT_INITIAL_ETH_BALANCE);
        assertEq(vault.balances(alice), ALICE_DEPOSIT);
        assertEq(vault.balances(bob), BOB_DEPOSIT);
        assertEq(player.balance, PLAYER_INITIAL_ETH_BALANCE);
        assertEq(recovery.balance, 0);
    }

    /**
     * CODE YOUR SOLUTION HERE
     */
    function test_tipJarDrain() public checkSolvedByPlayer {
        // Your exploit goes here
    }

    /**
     * CHECKS SUCCESS CONDITIONS - DO NOT TOUCH
     */
    function _isSolved() private view {
        // Vault must be completely drained
        assertEq(address(vault).balance, 0, "Vault still has ETH");

        // All stolen ETH must be transferred to the recovery address
        assertGe(recovery.balance, VAULT_INITIAL_ETH_BALANCE, "Not enough ETH in recovery");
    }
}
