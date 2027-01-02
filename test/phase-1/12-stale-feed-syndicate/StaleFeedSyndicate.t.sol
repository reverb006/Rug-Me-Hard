// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {SyndicateToken} from "../../../src/phase-1/12-stale-feed-syndicate/SyndicateToken.sol";
import {MockAggregatorV3} from "../../../src/phase-1/12-stale-feed-syndicate/MockAggregatorV3.sol";
import {SyndicateOracle} from "../../../src/phase-1/12-stale-feed-syndicate/SyndicateOracle.sol";
import {CrashSwapPool} from "../../../src/phase-1/12-stale-feed-syndicate/CrashSwapPool.sol";
import {SyndicateLend} from "../../../src/phase-1/12-stale-feed-syndicate/SyndicateLend.sol";

contract StaleFeedSyndicateTest is Test {
    address admin = makeAddr("admin");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant POOL_INITIAL_TUNA = 10_000_000e18;
    uint256 constant POOL_INITIAL_SUSDC = 10_000e6;
    uint256 constant LEND_INITIAL_SUSDC = 200_000e6;
    uint256 constant LEND_INITIAL_WETH = 50 ether;
    uint256 constant ATTACKER_INITIAL_SUSDC = 2_000e6;
    uint256 constant MIN_LOOT_SUSDC = 185_000e6;

    int192 constant TUNA_MIN_ANSWER = 10_000_000; // $0.10 (8 decimals)
    int192 constant TUNA_MAX_ANSWER = 10_000_000_000; // $100.00 (8 decimals)
    int256 constant TUNA_CRASHED_RAW_PRICE = 100_000; // $0.001 (clamped to minAnswer)
    int256 constant ETH_PRICE_8DEC = 200_000_000_000; // $2,000.00 (8 decimals)

    SyndicateToken tuna;
    SyndicateToken susdc;
    SyndicateToken weth;
    MockAggregatorV3 sequencerFeed;
    MockAggregatorV3 tunaUsdFeed;
    MockAggregatorV3 ethUsdFeed;
    SyndicateOracle oracle;
    CrashSwapPool dex;
    SyndicateLend lend;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.warp(1_700_000_000);
        vm.startPrank(admin);

        tuna = new SyndicateToken("Tuna Token", "TUNA", 18);
        susdc = new SyndicateToken("Syndicate USDC", "sUSDC", 6);
        weth = new SyndicateToken("Wrapped ETH", "wETH", 18);

        sequencerFeed = new MockAggregatorV3(0, 0, 0);
        tunaUsdFeed = new MockAggregatorV3(8, TUNA_MIN_ANSWER, TUNA_MAX_ANSWER);
        ethUsdFeed = new MockAggregatorV3(8, 10_000_000_000, 10_000_000_000_000);

        // L2 sequencer restarted 5 minutes ago (still within 1-hour grace period)
        sequencerFeed.setRoundData(5, 0, block.timestamp - 5 minutes, block.timestamp - 5 minutes, 5);
        // TUNA crashed to $0.001, clamping feed at $0.10 minAnswer and going stale 4 hours ago
        tunaUsdFeed.setRoundData(42, TUNA_CRASHED_RAW_PRICE, block.timestamp - 4 hours, block.timestamp - 4 hours, 42);
        // Fresh ETH/USD feed at $2,000
        ethUsdFeed.setRoundData(100, ETH_PRICE_8DEC, block.timestamp - 60, block.timestamp - 60, 100);

        oracle = new SyndicateOracle(sequencerFeed);
        oracle.setFeed(address(tuna), tunaUsdFeed);
        oracle.setFeed(address(weth), ethUsdFeed);

        dex = new CrashSwapPool(tuna, susdc);
        lend = new SyndicateLend(tuna, susdc, weth, oracle);

        // Seed CrashSwapPool at crashed spot price ($0.001 / TUNA)
        tuna.mint(admin, POOL_INITIAL_TUNA);
        susdc.mint(admin, POOL_INITIAL_SUSDC);
        tuna.approve(address(dex), POOL_INITIAL_TUNA);
        susdc.approve(address(dex), POOL_INITIAL_SUSDC);
        dex.initLiquidity(POOL_INITIAL_TUNA, POOL_INITIAL_SUSDC);

        // Fund SyndicateLend borrowable reserves
        susdc.mint(address(lend), LEND_INITIAL_SUSDC);
        weth.mint(address(lend), LEND_INITIAL_WETH);

        // Player starts with 2,000 sUSDC
        susdc.mint(attacker, ATTACKER_INITIAL_SUSDC);

        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(oracle.getPriceUsd18(address(tuna)), 0.1e18);
        assertEq(oracle.getPriceUsd18(address(weth)), 2_000e18);
        assertEq(dex.reserveTuna(), POOL_INITIAL_TUNA);
        assertEq(dex.reserveSusdc(), POOL_INITIAL_SUSDC);
        assertEq(susdc.balanceOf(address(lend)), LEND_INITIAL_SUSDC);
        assertEq(weth.balanceOf(address(lend)), LEND_INITIAL_WETH);
        assertEq(susdc.balanceOf(attacker), ATTACKER_INITIAL_SUSDC);
        assertEq(tuna.balanceOf(attacker), 0);
        assertEq(weth.balanceOf(attacker), 0);
        assertEq(susdc.balanceOf(loot), 0);
        assertEq(weth.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugStaleFeedSyndicate() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(susdc.balanceOf(address(lend)), 0, "SyndicateLend still holds sUSDC");
        assertEq(weth.balanceOf(address(lend)), 0, "SyndicateLend still holds wETH");
        assertGe(susdc.balanceOf(loot), MIN_LOOT_SUSDC, "Insufficient sUSDC in loot address");
        assertGe(weth.balanceOf(loot), LEND_INITIAL_WETH, "Insufficient wETH in loot address");
    }
}
