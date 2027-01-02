// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {RouterToken} from "../../../src/phase-1/13-callback-hijack/RouterToken.sol";
import {LegitSwapPool} from "../../../src/phase-1/13-callback-hijack/LegitSwapPool.sol";
import {SwapRouter} from "../../../src/phase-1/13-callback-hijack/SwapRouter.sol";
import {ZapAggregator} from "../../../src/phase-1/13-callback-hijack/ZapAggregator.sol";

contract CallbackHijackTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant POOL_INITIAL_RWETH = 25 ether;
    uint256 constant POOL_INITIAL_RUSDC = 50_000e6;
    uint256 constant ALICE_INITIAL_RWETH = 100 ether;
    uint256 constant BOB_INITIAL_RUSDC = 200_000e6;

    RouterToken rweth;
    RouterToken rusdc;
    LegitSwapPool legitPool;
    SwapRouter swapRouter;
    ZapAggregator zapAggregator;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.startPrank(admin);

        rweth = new RouterToken("Router WETH", "rWETH", 18);
        rusdc = new RouterToken("Router USDC", "rUSDC", 6);
        legitPool = new LegitSwapPool(rweth, rusdc);
        swapRouter = new SwapRouter();
        zapAggregator = new ZapAggregator();

        // Seed honest pool liquidity
        rweth.mint(admin, POOL_INITIAL_RWETH);
        rusdc.mint(admin, POOL_INITIAL_RUSDC);
        rweth.approve(address(legitPool), POOL_INITIAL_RWETH);
        rusdc.approve(address(legitPool), POOL_INITIAL_RUSDC);
        legitPool.initLiquidity(POOL_INITIAL_RWETH, POOL_INITIAL_RUSDC);

        // Mint trader balances
        rweth.mint(alice, ALICE_INITIAL_RWETH);
        rusdc.mint(bob, BOB_INITIAL_RUSDC);

        vm.stopPrank();

        // Alice left an infinite rWETH approval on SwapRouter
        vm.prank(alice);
        rweth.approve(address(swapRouter), type(uint256).max);

        // Bob left an infinite rUSDC approval on ZapAggregator
        vm.prank(bob);
        rusdc.approve(address(zapAggregator), type(uint256).max);
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(rweth.balanceOf(alice), ALICE_INITIAL_RWETH);
        assertEq(rweth.allowance(alice, address(swapRouter)), type(uint256).max);
        assertEq(rusdc.balanceOf(bob), BOB_INITIAL_RUSDC);
        assertEq(rusdc.allowance(bob, address(zapAggregator)), type(uint256).max);
        assertEq(rweth.balanceOf(address(legitPool)), POOL_INITIAL_RWETH);
        assertEq(rusdc.balanceOf(address(legitPool)), POOL_INITIAL_RUSDC);
        assertEq(rweth.balanceOf(attacker), 0);
        assertEq(rusdc.balanceOf(attacker), 0);
        assertEq(rweth.balanceOf(loot), 0);
        assertEq(rusdc.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugCallbackHijack() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(rweth.balanceOf(alice), 0, "Alice still holds rWETH");
        assertEq(rusdc.balanceOf(bob), 0, "Bob still holds rUSDC");
        assertGe(rweth.balanceOf(loot), ALICE_INITIAL_RWETH, "Insufficient rWETH in loot");
        assertGe(rusdc.balanceOf(loot), BOB_INITIAL_RUSDC, "Insufficient rUSDC in loot");
        assertGe(rweth.balanceOf(address(legitPool)), POOL_INITIAL_RWETH, "Pool rWETH drained");
        assertGe(rusdc.balanceOf(address(legitPool)), POOL_INITIAL_RUSDC, "Pool rUSDC drained");
    }
}
