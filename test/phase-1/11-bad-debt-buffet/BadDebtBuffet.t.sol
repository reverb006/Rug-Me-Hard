// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {BuffetERC20} from "../../../src/phase-1/11-bad-debt-buffet/BuffetERC20.sol";
import {FlashWethPool} from "../../../src/phase-1/11-bad-debt-buffet/FlashWethPool.sol";
import {BuffetLend} from "../../../src/phase-1/11-bad-debt-buffet/BuffetLend.sol";

contract BadDebtBuffetTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant LEND_INITIAL_BUSD = 1_000_000e18;
    uint256 constant INSURANCE_RESERVE_WETH = 50 ether;
    uint256 constant ALICE_COLLATERAL_WETH = 100 ether;
    uint256 constant ALICE_BORROW_BUSD = 50_000e18;
    uint256 constant FLASH_POOL_WETH = 500 ether;
    uint256 constant ATTACKER_INITIAL_WETH = 1 ether;

    BuffetERC20 weth;
    BuffetERC20 busd;
    FlashWethPool flashPool;
    BuffetLend lend;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.startPrank(admin);

        weth = new BuffetERC20("Wrapped ETH", "wETH");
        busd = new BuffetERC20("Buffet USD", "bUSD");
        flashPool = new FlashWethPool(weth);
        lend = new BuffetLend(weth, busd);

        // Seed bUSD borrow liquidity, wETH insurance reserve, flash pool, and initial accounts
        busd.mint(address(lend), LEND_INITIAL_BUSD);
        weth.mint(admin, INSURANCE_RESERVE_WETH);
        weth.approve(address(lend), INSURANCE_RESERVE_WETH);
        lend.fundInsurance(INSURANCE_RESERVE_WETH);

        weth.mint(address(flashPool), FLASH_POOL_WETH);
        weth.mint(alice, ALICE_COLLATERAL_WETH);
        weth.mint(attacker, ATTACKER_INITIAL_WETH);

        vm.stopPrank();

        // Honest borrower Alice deposits 100 wETH and borrows 50,000 bUSD (healthy 25% LTV)
        vm.startPrank(alice);
        weth.approve(address(lend), ALICE_COLLATERAL_WETH);
        lend.depositCollateral(ALICE_COLLATERAL_WETH);
        lend.borrow(ALICE_BORROW_BUSD);
        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(lend.insuranceReserveWeth(), INSURANCE_RESERVE_WETH);
        assertEq(lend.collateralOf(alice), ALICE_COLLATERAL_WETH);
        assertEq(lend.debtOf(alice), ALICE_BORROW_BUSD + (ALICE_BORROW_BUSD * lend.BORROW_FEE_BPS()) / 10_000);
        assertFalse(lend.isLiquidatable(alice));
        assertEq(weth.balanceOf(address(lend)), INSURANCE_RESERVE_WETH + ALICE_COLLATERAL_WETH);
        assertEq(busd.balanceOf(address(lend)), LEND_INITIAL_BUSD - ALICE_BORROW_BUSD);
        assertEq(weth.balanceOf(address(flashPool)), FLASH_POOL_WETH);
        assertEq(weth.balanceOf(attacker), ATTACKER_INITIAL_WETH);
        assertEq(weth.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugBadDebtBuffet() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(lend.insuranceReserveWeth(), 0, "Insurance reserve still holds wETH");
        assertGe(weth.balanceOf(loot), INSURANCE_RESERVE_WETH, "Insufficient wETH in loot address");
        assertGe(weth.balanceOf(address(lend)), ALICE_COLLATERAL_WETH, "Honest collateral drained");
        assertGe(weth.balanceOf(address(flashPool)), FLASH_POOL_WETH, "Flash pool liquidity depleted");
    }
}
