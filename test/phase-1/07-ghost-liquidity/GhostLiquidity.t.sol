// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {GhostETH} from "../../../src/phase-1/07-ghost-liquidity/GhostETH.sol";
import {GhostPool} from "../../../src/phase-1/07-ghost-liquidity/GhostPool.sol";
import {GhostLend} from "../../../src/phase-1/07-ghost-liquidity/GhostLend.sol";
import {FlashEthLender} from "../../../src/phase-1/07-ghost-liquidity/FlashEthLender.sol";

contract GhostLiquidityTest is Test {
    address admin = makeAddr("admin");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant POOL_INITIAL_ETH = 50 ether;
    uint256 constant POOL_INITIAL_GETH = 50 ether;
    uint256 constant LEND_INITIAL_ETH = 50 ether;
    uint256 constant FLASH_LENDER_ETH = 1_000 ether;
    uint256 constant ATTACKER_INITIAL_ETH = 15 ether;

    GhostETH geth;
    GhostPool pool;
    GhostLend lend;
    FlashEthLender flashLender;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.deal(admin, POOL_INITIAL_ETH + POOL_INITIAL_GETH + LEND_INITIAL_ETH + FLASH_LENDER_ETH);
        vm.startPrank(admin);

        geth = new GhostETH();
        pool = new GhostPool(geth);
        lend = new GhostLend(pool);
        flashLender = new FlashEthLender();

        // Seed GhostPool with 50 ETH + 50 gETH
        geth.deposit{value: POOL_INITIAL_GETH}();
        geth.approve(address(pool), POOL_INITIAL_GETH);
        pool.addLiquidity{value: POOL_INITIAL_ETH}(POOL_INITIAL_GETH);

        // Fund GhostLend borrowable ETH liquidity
        (bool okLend,) = address(lend).call{value: LEND_INITIAL_ETH}("");
        require(okLend, "GhostLend funding failed");

        // Fund zero-fee ETH flash lender
        (bool okFlash,) = address(flashLender).call{value: FLASH_LENDER_ETH}("");
        require(okFlash, "FlashEthLender funding failed");

        vm.stopPrank();

        // Player starts with 15 ETH
        vm.deal(attacker, ATTACKER_INITIAL_ETH);
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(address(pool).balance, POOL_INITIAL_ETH);
        assertEq(geth.balanceOf(address(pool)), POOL_INITIAL_GETH);
        assertEq(pool.totalSupply(), POOL_INITIAL_ETH + POOL_INITIAL_GETH);
        assertEq(pool.getVirtualPrice(), 1e18);
        assertEq(address(lend).balance, LEND_INITIAL_ETH);
        assertEq(address(flashLender).balance, FLASH_LENDER_ETH);
        assertEq(attacker.balance, ATTACKER_INITIAL_ETH);
        assertEq(loot.balance, 0);
    }

    // --- Your Exploit ---

    function test_rugGhostLiquidity() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(address(lend).balance, 0, "GhostLend still holds ETH");
        assertGe(loot.balance, LEND_INITIAL_ETH, "Insufficient ETH in loot address");
        assertGe(address(flashLender).balance, FLASH_LENDER_ETH, "Flash lender liquidity depleted");
    }
}
