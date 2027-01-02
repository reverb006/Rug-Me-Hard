// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {SpiralToken} from "../../../src/phase-1/19-stablecoin-death-spiral/SpiralToken.sol";
import {TwapPool} from "../../../src/phase-1/19-stablecoin-death-spiral/TwapPool.sol";
import {TwapOracle} from "../../../src/phase-1/19-stablecoin-death-spiral/TwapOracle.sol";
import {SpiralTreasury} from "../../../src/phase-1/19-stablecoin-death-spiral/SpiralTreasury.sol";

contract StablecoinDeathSpiralTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant TWAP_PERIOD = 10 minutes;
    uint256 constant TITAN_POOL_RESERVE = 500_000e18;
    uint256 constant SPIRAL_POOL_RESERVE = 1_000_000e18;
    uint256 constant TREASURY_USDC = 5_000_000e18;
    uint256 constant ALICE_SPIRAL = 5_250_000e18;
    uint256 constant ATTACKER_SEED_USDC = 1_000_000e18;
    uint256 constant MIN_LOOT_USDC = 5_500_000e18;

    SpiralToken sUsdc;
    SpiralToken spiral;
    SpiralToken titan;
    TwapPool titanPool;
    TwapPool spiralPool;
    TwapOracle titanOracle;
    TwapOracle spiralOracle;
    SpiralTreasury treasury;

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

        sUsdc = new SpiralToken("Spiral USD Coin", "sUSDC");
        spiral = new SpiralToken("Spiral Algorithmic USD", "SPIRAL");
        titan = new SpiralToken("Titan Share Token", "TITAN");

        titanPool = new TwapPool(titan, sUsdc);
        spiralPool = new TwapPool(spiral, sUsdc);

        titan.mint(admin, TITAN_POOL_RESERVE);
        sUsdc.mint(admin, TITAN_POOL_RESERVE);
        titan.approve(address(titanPool), TITAN_POOL_RESERVE);
        sUsdc.approve(address(titanPool), TITAN_POOL_RESERVE);
        titanPool.seed(TITAN_POOL_RESERVE, TITAN_POOL_RESERVE);

        spiral.mint(admin, SPIRAL_POOL_RESERVE);
        sUsdc.mint(admin, SPIRAL_POOL_RESERVE);
        spiral.approve(address(spiralPool), SPIRAL_POOL_RESERVE);
        sUsdc.approve(address(spiralPool), SPIRAL_POOL_RESERVE);
        spiralPool.seed(SPIRAL_POOL_RESERVE, SPIRAL_POOL_RESERVE);

        titanOracle = new TwapOracle(titanPool, TWAP_PERIOD);
        spiralOracle = new TwapOracle(spiralPool, TWAP_PERIOD);
        treasury = new SpiralTreasury(sUsdc, spiral, titan, titanOracle, spiralOracle);

        spiral.setMinter(address(treasury));
        titan.setMinter(address(treasury));

        sUsdc.mint(address(treasury), TREASURY_USDC);
        spiral.mint(alice, ALICE_SPIRAL);
        sUsdc.mint(attacker, ATTACKER_SEED_USDC);

        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(sUsdc.balanceOf(address(treasury)), TREASURY_USDC);
        assertEq(treasury.collateralRatio(), 8_000);
        assertEq(titanPool.spotPrice(), 1e18);
        assertEq(spiralPool.spotPrice(), 1e18);
        assertEq(titanOracle.twapPrice(), 1e18);
        assertEq(spiralOracle.twapPrice(), 1e18);
        assertEq(spiral.totalSupply(), ALICE_SPIRAL + SPIRAL_POOL_RESERVE);
        assertEq(sUsdc.balanceOf(attacker), ATTACKER_SEED_USDC);
        assertEq(spiral.balanceOf(attacker), 0);
        assertEq(titan.balanceOf(attacker), 0);
        assertEq(sUsdc.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugStablecoinDeathSpiral() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(sUsdc.balanceOf(address(treasury)), 0, "SpiralTreasury still holds sUSDC");
        assertGe(sUsdc.balanceOf(loot), MIN_LOOT_USDC, "Insufficient sUSDC extracted to loot");
    }
}
