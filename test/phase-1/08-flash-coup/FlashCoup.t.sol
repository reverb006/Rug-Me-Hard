// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {CoupToken} from "../../../src/phase-1/08-flash-coup/CoupToken.sol";
import {GovFlashPool} from "../../../src/phase-1/08-flash-coup/GovFlashPool.sol";
import {CoupTreasury} from "../../../src/phase-1/08-flash-coup/CoupTreasury.sol";
import {CoupGovernor} from "../../../src/phase-1/08-flash-coup/CoupGovernor.sol";

contract FlashCoupTest is Test {
    address admin = makeAddr("admin");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant FLASH_POOL_COUP = 600_000e18;
    uint256 constant ALICE_COUP = 200_000e18;
    uint256 constant BOB_COUP = 199_000e18;
    uint256 constant ATTACKER_COUP = 1_000e18;
    uint256 constant TREASURY_INITIAL_ETH = 100 ether;

    CoupToken coup;
    GovFlashPool flashPool;
    CoupTreasury treasury;
    CoupGovernor governor;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.deal(admin, TREASURY_INITIAL_ETH);
        vm.startPrank(admin);

        coup = new CoupToken();
        flashPool = new GovFlashPool(coup);
        treasury = new CoupTreasury();
        governor = new CoupGovernor(coup, treasury);

        treasury.setGovernance(address(governor));

        // Distribute 1,000,000 COUP governance supply
        coup.mint(address(flashPool), FLASH_POOL_COUP);
        coup.mint(alice, ALICE_COUP);
        coup.mint(bob, BOB_COUP);
        coup.mint(attacker, ATTACKER_COUP);

        // Seed DAO treasury with 100 ETH
        (bool ok,) = address(treasury).call{value: TREASURY_INITIAL_ETH}("");
        require(ok, "Treasury funding failed");

        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(coup.totalSupply(), FLASH_POOL_COUP + ALICE_COUP + BOB_COUP + ATTACKER_COUP);
        assertEq(coup.balanceOf(address(flashPool)), FLASH_POOL_COUP);
        assertEq(coup.balanceOf(alice), ALICE_COUP);
        assertEq(coup.balanceOf(bob), BOB_COUP);
        assertEq(coup.balanceOf(attacker), ATTACKER_COUP);
        assertEq(treasury.governance(), address(governor));
        assertEq(address(treasury).balance, TREASURY_INITIAL_ETH);
        assertEq(attacker.balance, 0);
        assertEq(loot.balance, 0);
    }

    // --- Your Exploit ---

    function test_rugFlashCoup() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(address(treasury).balance, 0, "Treasury still holds ETH");
        assertGe(loot.balance, TREASURY_INITIAL_ETH, "Insufficient ETH in loot address");
        assertGe(coup.balanceOf(address(flashPool)), FLASH_POOL_COUP, "Flash pool liquidity depleted");
    }
}
