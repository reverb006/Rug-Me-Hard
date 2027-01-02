// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {CurveETH} from "../../../src/phase-1/18-curveball-compiler/CurveETH.sol";
import {FlashEthLender} from "../../../src/phase-1/18-curveball-compiler/FlashEthLender.sol";
import {CurveballPool} from "../../../src/phase-1/18-curveball-compiler/CurveballPool.sol";

contract CurveballCompilerTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant ALICE_DEPOSIT = 600 ether;
    uint256 constant BOB_DEPOSIT = 400 ether;
    uint256 constant INITIAL_RESERVE = ALICE_DEPOSIT + BOB_DEPOSIT; // 1,000 ETH + 1,000 cETH
    uint256 constant LENDER_ETH = 15_000 ether;

    uint256 constant MAX_POOL_REMAINING = 50 ether;
    uint256 constant MIN_LOOT_TOTAL = 1_950 ether;

    CurveETH cEth;
    FlashEthLender lender;
    CurveballPool pool;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.startPrank(admin);

        cEth = new CurveETH();
        lender = new FlashEthLender();
        pool = new CurveballPool(cEth);

        vm.deal(address(lender), LENDER_ETH);

        vm.deal(alice, ALICE_DEPOSIT);
        cEth.mint(alice, ALICE_DEPOSIT);
        vm.deal(bob, BOB_DEPOSIT);
        cEth.mint(bob, BOB_DEPOSIT);

        vm.stopPrank();

        vm.startPrank(alice);
        cEth.approve(address(pool), ALICE_DEPOSIT);
        pool.addLiquidity{value: ALICE_DEPOSIT}([ALICE_DEPOSIT, ALICE_DEPOSIT], 0);
        vm.stopPrank();

        vm.startPrank(bob);
        cEth.approve(address(pool), BOB_DEPOSIT);
        pool.addLiquidity{value: BOB_DEPOSIT}([BOB_DEPOSIT, BOB_DEPOSIT], 0);
        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(address(pool).balance, INITIAL_RESERVE);
        assertEq(cEth.balanceOf(address(pool)), INITIAL_RESERVE);
        assertEq(pool.balances(0), INITIAL_RESERVE);
        assertEq(pool.balances(1), INITIAL_RESERVE);
        assertEq(pool.totalSupply(), INITIAL_RESERVE * 2);
        assertEq(pool.getVirtualPrice(), 1e18);
        assertEq(address(lender).balance, LENDER_ETH);
        assertEq(attacker.balance, 0);
        assertEq(cEth.balanceOf(attacker), 0);
        assertEq(loot.balance, 0);
        assertEq(cEth.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugCurveballCompiler() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        uint256 poolRemaining = address(pool).balance + cEth.balanceOf(address(pool));
        assertLe(poolRemaining, MAX_POOL_REMAINING, "CurveballPool still holds too much liquidity");

        uint256 lootTotal = loot.balance + cEth.balanceOf(loot);
        assertGe(lootTotal, MIN_LOOT_TOTAL, "Insufficient ETH + cETH extracted to loot");

        assertGe(address(lender).balance, LENDER_ETH, "FlashEthLender depleted");
    }
}
