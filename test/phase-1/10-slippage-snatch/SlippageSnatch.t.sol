// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {SnatchUSD} from "../../../src/phase-1/10-slippage-snatch/SnatchUSD.sol";
import {FlashSusdPool} from "../../../src/phase-1/10-slippage-snatch/FlashSusdPool.sol";
import {SnatchMarket} from "../../../src/phase-1/10-slippage-snatch/SnatchMarket.sol";

contract SlippageSnatchTest is Test {
    address admin = makeAddr("admin");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant MARKET_INITIAL_ETH = 50 ether;
    uint256 constant FLASH_POOL_SUSD = 300_000e18;
    uint256 constant ATTACKER_INITIAL_SUSD = 100e18;

    SnatchUSD susd;
    FlashSusdPool flashPool;
    SnatchMarket market;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.deal(admin, MARKET_INITIAL_ETH);
        vm.startPrank(admin);

        susd = new SnatchUSD();
        flashPool = new FlashSusdPool(susd);
        market = new SnatchMarket(susd);

        // Seed zero-fee sUSD flash pool and attacker starting balance
        susd.mint(address(flashPool), FLASH_POOL_SUSD);
        susd.mint(attacker, ATTACKER_INITIAL_SUSD);

        // Seed SnatchMarket borrowable ETH liquidity (sUSD collateral side starts empty)
        (bool ok,) = address(market).call{value: MARKET_INITIAL_ETH}("");
        require(ok, "Market ETH funding failed");

        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(market.totalShares(), 0);
        assertEq(susd.balanceOf(address(market)), 0);
        assertEq(market.exchangeRate(), 1e18);
        assertEq(address(market).balance, MARKET_INITIAL_ETH);
        assertEq(susd.balanceOf(address(flashPool)), FLASH_POOL_SUSD);
        assertEq(susd.balanceOf(attacker), ATTACKER_INITIAL_SUSD);
        assertEq(attacker.balance, 0);
        assertEq(loot.balance, 0);
    }

    // --- Your Exploit ---

    function test_rugSlippageSnatch() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(address(market).balance, 0, "Market still holds ETH");
        assertGe(loot.balance, MARKET_INITIAL_ETH, "Insufficient ETH in loot address");
        assertGe(susd.balanceOf(address(flashPool)), FLASH_POOL_SUSD, "Flash pool liquidity depleted");
    }
}
