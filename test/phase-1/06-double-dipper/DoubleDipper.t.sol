// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {CallbackToken} from "../../../src/phase-1/06-double-dipper/CallbackToken.sol";
import {StableCoin} from "../../../src/phase-1/06-double-dipper/StableCoin.sol";
import {DipperVault} from "../../../src/phase-1/06-double-dipper/DipperVault.sol";

contract DoubleDipperTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant INITIAL_VAULT_DUSD = 200_000e18;
    uint256 constant ALICE_COLLATERAL_AMPX = 50_000e18;
    uint256 constant ATTACKER_INITIAL_AMPX = 25_000e18;

    CallbackToken ampx;
    StableCoin dusd;
    DipperVault vault;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.startPrank(admin);

        ampx = new CallbackToken();
        dusd = new StableCoin();
        vault = new DipperVault(ampx, dusd);

        // Seed vault borrowable dUSD liquidity and mint initial AMPX holdings
        dusd.mint(address(vault), INITIAL_VAULT_DUSD);
        ampx.mint(alice, ALICE_COLLATERAL_AMPX);
        ampx.mint(attacker, ATTACKER_INITIAL_AMPX);

        vm.stopPrank();

        // Honest depositor stakes collateral in the vault
        vm.startPrank(alice);
        ampx.approve(address(vault), ALICE_COLLATERAL_AMPX);
        vault.depositCollateral(ALICE_COLLATERAL_AMPX);
        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(dusd.balanceOf(address(vault)), INITIAL_VAULT_DUSD);
        assertEq(ampx.balanceOf(address(vault)), ALICE_COLLATERAL_AMPX);
        assertEq(vault.collateralOf(alice), ALICE_COLLATERAL_AMPX);
        assertEq(vault.debtOf(alice), 0);
        assertEq(ampx.balanceOf(attacker), ATTACKER_INITIAL_AMPX);
        assertEq(dusd.balanceOf(attacker), 0);
        assertEq(dusd.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugDoubleDipper() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(dusd.balanceOf(address(vault)), 0, "Vault still holds dUSD liquidity");
        assertGe(dusd.balanceOf(loot), INITIAL_VAULT_DUSD, "Insufficient dUSD in loot address");
        assertGe(ampx.balanceOf(address(vault)), ALICE_COLLATERAL_AMPX, "Honest collateral drained");
    }
}
