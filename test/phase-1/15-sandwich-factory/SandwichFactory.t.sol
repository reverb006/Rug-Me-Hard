// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {FactoryToken} from "../../../src/phase-1/15-sandwich-factory/FactoryToken.sol";
import {FlashLender} from "../../../src/phase-1/15-sandwich-factory/FlashLender.sol";
import {FactoryCLMM} from "../../../src/phase-1/15-sandwich-factory/FactoryCLMM.sol";
import {SandwichVault} from "../../../src/phase-1/15-sandwich-factory/SandwichVault.sol";

contract SandwichFactoryTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant INITIAL_SQRT_PRICE = 50e18; // 1 sWETH = 2,500 sUSDC
    uint256 constant FAIR_ETH_PRICE = 2_500;

    uint256 constant BASE_LIQUIDITY = 500e18; // 8 sWETH + 20,000 sUSDC across [10, 250]
    uint256 constant LP_WETH = 200e18;
    uint256 constant LP_USDC = 600_000e18;

    uint256 constant LENDER_WETH = 2_000e18;
    uint256 constant LENDER_USDC = 5_000_000e18;

    uint256 constant TARGET_EXTRACT_VALUE = 2_000_000e18;
    uint256 constant MAX_REMAINING_VAULT_VALUE = 200_000e18;

    FactoryToken sWeth;
    FactoryToken sUsdc;
    FlashLender lender;
    FactoryCLMM pool;
    SandwichVault vault;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.warp(1 days);
        vm.startPrank(admin);

        sWeth = new FactoryToken("Sandwich Wrapped Ether", "sWETH");
        sUsdc = new FactoryToken("Sandwich USD Coin", "sUSDC");

        address[] memory supported = new address[](2);
        supported[0] = address(sWeth);
        supported[1] = address(sUsdc);
        lender = new FlashLender(supported);

        sWeth.mint(address(lender), LENDER_WETH);
        sUsdc.mint(address(lender), LENDER_USDC);

        pool = new FactoryCLMM(sWeth, sUsdc, INITIAL_SQRT_PRICE);

        // Seed passive full-range base liquidity [10, 250]
        sWeth.mint(admin, 8e18);
        sUsdc.mint(admin, 20_000e18);
        sWeth.approve(address(pool), 8e18);
        sUsdc.approve(address(pool), 20_000e18);
        pool.mint(10, 250, BASE_LIQUIDITY);

        vault = new SandwichVault(pool, 40, 60);

        sWeth.mint(alice, LP_WETH);
        sUsdc.mint(alice, LP_USDC);
        sWeth.mint(bob, LP_WETH);
        sUsdc.mint(bob, LP_USDC);
        vm.stopPrank();

        vm.startPrank(alice);
        sWeth.approve(address(vault), LP_WETH);
        sUsdc.approve(address(vault), LP_USDC);
        vault.deposit(LP_WETH, LP_USDC);
        vm.stopPrank();

        vm.startPrank(bob);
        sWeth.approve(address(vault), LP_WETH);
        sUsdc.approve(address(vault), LP_USDC);
        vault.deposit(LP_WETH, LP_USDC);
        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(pool.sqrtPrice(), INITIAL_SQRT_PRICE);
        assertEq(pool.spotPrice(), 2_500e18);
        assertEq(vault.posLower(), 40);
        assertEq(vault.posUpper(), 60);
        assertEq(vault.posLiquidity(), 120_000e18);

        (uint256 vaultWeth, uint256 vaultUsdc) = vault.totalAssets();
        assertEq(vaultWeth, 400e18);
        assertEq(vaultUsdc, 1_200_000e18);

        assertEq(sWeth.balanceOf(address(lender)), LENDER_WETH);
        assertEq(sUsdc.balanceOf(address(lender)), LENDER_USDC);
        assertEq(sWeth.balanceOf(attacker), 0);
        assertEq(sUsdc.balanceOf(attacker), 0);
        assertEq(sWeth.balanceOf(loot), 0);
        assertEq(sUsdc.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugSandwichFactory() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        uint256 lootValue = sWeth.balanceOf(loot) * FAIR_ETH_PRICE + sUsdc.balanceOf(loot);
        assertGe(lootValue, TARGET_EXTRACT_VALUE, "Insufficient value extracted to loot");

        (uint256 vaultWeth, uint256 vaultUsdc) = vault.totalAssets();
        uint256 vaultValue = vaultWeth * FAIR_ETH_PRICE + vaultUsdc;
        assertLe(vaultValue, MAX_REMAINING_VAULT_VALUE, "Vault still holds too much value");

        assertGe(sWeth.balanceOf(address(lender)), LENDER_WETH, "FlashLender sWETH depleted");
        assertGe(sUsdc.balanceOf(address(lender)), LENDER_USDC, "FlashLender sUSDC depleted");
    }
}
