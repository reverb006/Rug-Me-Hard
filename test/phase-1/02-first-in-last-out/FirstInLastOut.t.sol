// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {RugUSD} from "../../../src/phase-1/02-first-in-last-out/RugUSD.sol";
import {AlphaYieldVault} from "../../../src/phase-1/02-first-in-last-out/AlphaYieldVault.sol";
import {InstitutionalDepositor} from "../../../src/phase-1/02-first-in-last-out/InstitutionalDepositor.sol";

contract FirstInLastOutTest is Test {
    address admin = makeAddr("admin");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant INSTITUTION_DEPOSIT = 50_000e18;
    uint256 constant ATTACKER_INITIAL_BALANCE = 50_001e18;

    RugUSD token;
    AlphaYieldVault vault;
    InstitutionalDepositor depositor;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.startPrank(admin);

        token = new RugUSD();
        vault = new AlphaYieldVault(token);
        depositor = new InstitutionalDepositor(token, vault, INSTITUTION_DEPOSIT);

        token.mint(address(depositor), INSTITUTION_DEPOSIT);
        token.mint(attacker, ATTACKER_INITIAL_BALANCE);

        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(vault.totalSupply(), 0);
        assertEq(vault.totalAssets(), 0);
        assertEq(token.balanceOf(address(depositor)), INSTITUTION_DEPOSIT);
        assertEq(token.balanceOf(attacker), ATTACKER_INITIAL_BALANCE);
        assertEq(token.balanceOf(loot), 0);
        assertFalse(depositor.executed());
    }

    // --- Your Exploit ---

    function test_rugFirstInLastOut() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertTrue(depositor.executed(), "Institutional deposit was not executed");
        assertEq(vault.balanceOf(address(depositor)), 0, "Institution still holds vault shares");
        assertEq(token.balanceOf(address(vault)), 0, "Vault still holds rUSD");
        assertGe(
            token.balanceOf(loot), ATTACKER_INITIAL_BALANCE + INSTITUTION_DEPOSIT, "Insufficient rUSD in loot address"
        );
    }
}
