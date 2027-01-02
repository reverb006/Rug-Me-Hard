// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {GrandToken} from "../../../src/phase-1/20-the-grand-rug/GrandToken.sol";
import {GrandFlashLender} from "../../../src/phase-1/20-the-grand-rug/GrandFlashLender.sol";
import {GrandPool} from "../../../src/phase-1/20-the-grand-rug/GrandPool.sol";
import {GrandLend} from "../../../src/phase-1/20-the-grand-rug/GrandLend.sol";
import {GrandVault} from "../../../src/phase-1/20-the-grand-rug/GrandVault.sol";
import {GrandGovernance} from "../../../src/phase-1/20-the-grand-rug/GrandGovernance.sol";
import {TreasuryV1, GrandProxy} from "../../../src/phase-1/20-the-grand-rug/GrandTreasury.sol";

contract TheGrandRugTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    address daoColdStorage = makeAddr("daoColdStorage");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant FLASH_RESERVES = 3_000_000e18;
    uint256 constant POOL_GOV = 250_000e18;
    uint256 constant POOL_USDC = 2_500_000e18;
    uint256 constant LEND_USDC = 2_000_000e18;
    uint256 constant ALICE_STAKE = 260_000e18;
    uint256 constant BOB_STAKE = 200_000e18;
    uint256 constant VAULT_GOV = ALICE_STAKE + BOB_STAKE; // 460,000 gGOV
    uint256 constant VAULT_ETH_REWARDS = 60 ether;
    uint256 constant COLD_GOV = 290_000e18; // Total gGOV supply = 1,000,000
    uint256 constant TREASURY_ETH = 500 ether;
    uint256 constant TREASURY_USDC = 1_000_000e18;

    uint256 constant MIN_LOOT_ETH = 500 ether;
    uint256 constant MIN_LOOT_USDC = 3_000_000e18;

    GrandToken gUsdc;
    GrandToken gGov;
    GrandFlashLender flashLender;
    GrandPool pool;
    GrandLend lend;
    GrandVault vault;
    GrandGovernance governance;
    TreasuryV1 treasuryImpl;
    GrandProxy treasuryProxy;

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

        gUsdc = new GrandToken("Grand USD Coin", "gUSDC");
        gGov = new GrandToken("Grand Governance", "gGOV");

        flashLender = new GrandFlashLender(gUsdc);
        gUsdc.mint(address(flashLender), FLASH_RESERVES);

        pool = new GrandPool(gGov, gUsdc);
        gGov.mint(admin, POOL_GOV);
        gUsdc.mint(admin, POOL_USDC);
        gGov.approve(address(pool), POOL_GOV);
        gUsdc.approve(address(pool), POOL_USDC);
        pool.seed(POOL_GOV, POOL_USDC);

        lend = new GrandLend(gGov, gUsdc, pool);
        gUsdc.mint(address(lend), LEND_USDC);

        vault = new GrandVault(gGov);
        vm.deal(address(vault), VAULT_ETH_REWARDS);
        gGov.mint(alice, ALICE_STAKE);
        gGov.mint(bob, BOB_STAKE);
        gGov.mint(daoColdStorage, COLD_GOV);

        governance = new GrandGovernance(gGov);
        treasuryImpl = new TreasuryV1();
        treasuryProxy = new GrandProxy(address(treasuryImpl), address(governance));
        TreasuryV1(address(treasuryProxy)).initialize(address(governance), gUsdc);

        vm.deal(address(treasuryProxy), TREASURY_ETH);
        gUsdc.mint(address(treasuryProxy), TREASURY_USDC);

        vm.stopPrank();

        vm.startPrank(alice);
        gGov.approve(address(vault), ALICE_STAKE);
        vault.stake(ALICE_STAKE);
        vm.stopPrank();

        vm.startPrank(bob);
        gGov.approve(address(vault), BOB_STAKE);
        vault.stake(BOB_STAKE);
        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(gGov.totalSupply(), 1_000_000e18);
        assertEq(gUsdc.balanceOf(address(flashLender)), FLASH_RESERVES);
        assertEq(pool.govSpotPrice(), 10e18);
        assertEq(gUsdc.balanceOf(address(lend)), LEND_USDC);
        assertEq(gGov.balanceOf(address(vault)), VAULT_GOV);
        assertEq(address(vault).balance, VAULT_ETH_REWARDS);
        assertEq(treasuryProxy.proxyAdmin(), address(governance));
        assertEq(treasuryProxy.implementation(), address(treasuryImpl));
        assertEq(address(treasuryProxy).balance, TREASURY_ETH);
        assertEq(gUsdc.balanceOf(address(treasuryProxy)), TREASURY_USDC);
        assertEq(attacker.balance, 0);
        assertEq(gUsdc.balanceOf(attacker), 0);
        assertEq(gGov.balanceOf(attacker), 0);
        assertEq(loot.balance, 0);
        assertEq(gUsdc.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugTheGrandRug() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(gUsdc.balanceOf(address(lend)), 0, "GrandLend still holds gUSDC");
        assertEq(gGov.balanceOf(address(vault)), 0, "GrandVault still holds gGOV");
        assertEq(address(treasuryProxy).balance, 0, "GrandTreasury still holds ETH");
        assertEq(gUsdc.balanceOf(address(treasuryProxy)), 0, "GrandTreasury still holds gUSDC");

        assertGe(loot.balance, MIN_LOOT_ETH, "Insufficient ETH in loot");
        assertGe(gUsdc.balanceOf(loot), MIN_LOOT_USDC, "Insufficient gUSDC in loot");
        assertGe(gUsdc.balanceOf(address(flashLender)), FLASH_RESERVES, "GrandFlashLender depleted");
    }
}
