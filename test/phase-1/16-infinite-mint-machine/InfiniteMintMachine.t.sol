// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {MintToken} from "../../../src/phase-1/16-infinite-mint-machine/MintToken.sol";
import {FlashLender} from "../../../src/phase-1/16-infinite-mint-machine/FlashLender.sol";
import {InfiniteLend} from "../../../src/phase-1/16-infinite-mint-machine/InfiniteLend.sol";

contract InfiniteMintMachineTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant ALICE_DEPOSIT = 6_000_000e18;
    uint256 constant BOB_DEPOSIT = 4_000_000e18;
    uint256 constant POOL_TVL = ALICE_DEPOSIT + BOB_DEPOSIT;
    uint256 constant LENDER_RESERVES = 20_000_000e18;
    uint256 constant MIN_LOOT_PROFIT = 9_950_000e18;

    MintToken mUsd;
    FlashLender lender;
    InfiniteLend lend;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.startPrank(admin);

        mUsd = new MintToken();
        lender = new FlashLender(mUsd);
        lend = new InfiniteLend(mUsd);

        mUsd.mint(address(lender), LENDER_RESERVES);
        mUsd.mint(alice, ALICE_DEPOSIT);
        mUsd.mint(bob, BOB_DEPOSIT);

        vm.stopPrank();

        vm.startPrank(alice);
        mUsd.approve(address(lend), ALICE_DEPOSIT);
        lend.deposit(ALICE_DEPOSIT);
        vm.stopPrank();

        vm.startPrank(bob);
        mUsd.approve(address(lend), BOB_DEPOSIT);
        lend.deposit(BOB_DEPOSIT);
        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(mUsd.balanceOf(address(lend)), POOL_TVL);
        assertEq(lend.totalCash(), POOL_TVL);
        assertEq(lend.totalEShares(), POOL_TVL);
        assertEq(lend.totalDebt(), 0);
        assertEq(lend.reserveBalance(), 0);
        assertEq(lend.eBalance(alice), ALICE_DEPOSIT);
        assertEq(lend.eBalance(bob), BOB_DEPOSIT);
        assertEq(mUsd.balanceOf(address(lender)), LENDER_RESERVES);
        assertEq(mUsd.balanceOf(attacker), 0);
        assertEq(mUsd.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugInfiniteMintMachine() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(mUsd.balanceOf(address(lend)), 0, "InfiniteLend still holds mUSD");
        assertGe(mUsd.balanceOf(loot), MIN_LOOT_PROFIT, "Insufficient mUSD in loot");
        assertGe(mUsd.balanceOf(address(lender)), LENDER_RESERVES, "FlashLender depleted");
    }
}
