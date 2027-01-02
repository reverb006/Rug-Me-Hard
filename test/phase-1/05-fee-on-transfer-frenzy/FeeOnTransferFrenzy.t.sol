// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {FrenzyToken} from "../../../src/phase-1/05-fee-on-transfer-frenzy/FrenzyToken.sol";
import {FlashEthVault} from "../../../src/phase-1/05-fee-on-transfer-frenzy/FlashEthVault.sol";
import {FrenzySwapPool} from "../../../src/phase-1/05-fee-on-transfer-frenzy/FrenzySwapPool.sol";

contract FeeOnTransferFrenzyTest is Test {
    address admin = makeAddr("admin");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant POOL_INITIAL_FRNZ = 100_000e18;
    uint256 constant POOL_INITIAL_ETH = 50 ether;
    uint256 constant FLASH_POOL_ETH = 1_000 ether;
    uint256 constant ATTACKER_INITIAL_ETH = 1 ether;
    uint256 constant MAX_REMAINING_POOL_ETH = 0.1 ether;
    uint256 constant MIN_LOOT_ETH = 49.5 ether;

    FrenzyToken frenzy;
    FrenzySwapPool pool;
    FlashEthVault flashVault;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.deal(admin, POOL_INITIAL_ETH + FLASH_POOL_ETH);
        vm.startPrank(admin);

        frenzy = new FrenzyToken();
        pool = new FrenzySwapPool(frenzy);
        flashVault = new FlashEthVault();

        // Seed FRNZ / ETH pool liquidity from tax-exempt deployer
        frenzy.mint(admin, POOL_INITIAL_FRNZ);
        frenzy.approve(address(pool), POOL_INITIAL_FRNZ);
        pool.initLiquidity{value: POOL_INITIAL_ETH}(POOL_INITIAL_FRNZ);

        // Fund zero-fee ETH flash loan vault
        (bool ok,) = address(flashVault).call{value: FLASH_POOL_ETH}("");
        require(ok, "Flash vault funding failed");

        vm.stopPrank();

        // Player starts with 1 ETH
        vm.deal(attacker, ATTACKER_INITIAL_ETH);
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(pool.reserveFrnz(), POOL_INITIAL_FRNZ);
        assertEq(frenzy.balanceOf(address(pool)), POOL_INITIAL_FRNZ);
        assertEq(pool.reserveEth(), POOL_INITIAL_ETH);
        assertEq(address(pool).balance, POOL_INITIAL_ETH);
        assertEq(address(flashVault).balance, FLASH_POOL_ETH);
        assertEq(attacker.balance, ATTACKER_INITIAL_ETH);
        assertEq(frenzy.balanceOf(attacker), 0);
        assertEq(loot.balance, 0);
    }

    // --- Your Exploit ---

    function test_rugFeeOnTransferFrenzy() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertLe(address(pool).balance, MAX_REMAINING_POOL_ETH, "Pool still holds ETH");
        assertGe(loot.balance, MIN_LOOT_ETH, "Insufficient ETH in loot address");
        assertGe(address(flashVault).balance, FLASH_POOL_ETH, "Flash vault liquidity depleted");
    }
}
