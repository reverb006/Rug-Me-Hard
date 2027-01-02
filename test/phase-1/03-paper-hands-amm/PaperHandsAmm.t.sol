// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {ERC20Token} from "../../../src/phase-1/03-paper-hands-amm/ERC20Token.sol";
import {PaperSwapPool} from "../../../src/phase-1/03-paper-hands-amm/PaperSwapPool.sol";
import {FlashLiquidity} from "../../../src/phase-1/03-paper-hands-amm/FlashLiquidity.sol";
import {PaperHandsLend} from "../../../src/phase-1/03-paper-hands-amm/PaperHandsLend.sol";

contract PaperHandsAmmTest is Test {
    address admin = makeAddr("admin");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant AMM_INITIAL_PAPER = 100_000e18;
    uint256 constant AMM_INITIAL_USDC = 100_000e18;
    uint256 constant LENDER_INITIAL_USDC = 100_000e18;
    uint256 constant FLASH_POOL_USDC = 500_000e18;
    uint256 constant ATTACKER_INITIAL_PAPER = 1_000e18;
    uint256 constant MIN_LOOT_USDC = 90_000e18;

    ERC20Token paper;
    ERC20Token usdc;
    PaperSwapPool pool;
    FlashLiquidity flashLender;
    PaperHandsLend lender;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.startPrank(admin);

        paper = new ERC20Token("Paper Token", "PAPER");
        usdc = new ERC20Token("Rug USDC", "rUSDC");

        pool = new PaperSwapPool(paper, usdc);
        flashLender = new FlashLiquidity(usdc);
        lender = new PaperHandsLend(paper, usdc, pool);

        // Seed AMM liquidity (1 PAPER = 1 rUSDC)
        paper.mint(admin, AMM_INITIAL_PAPER);
        usdc.mint(admin, AMM_INITIAL_USDC);
        paper.approve(address(pool), AMM_INITIAL_PAPER);
        usdc.approve(address(pool), AMM_INITIAL_USDC);
        pool.addLiquidity(AMM_INITIAL_PAPER, AMM_INITIAL_USDC);

        // Fund lending protocol and flash loan vault
        usdc.mint(address(lender), LENDER_INITIAL_USDC);
        usdc.mint(address(flashLender), FLASH_POOL_USDC);

        // Give attacker starting PAPER balance
        paper.mint(attacker, ATTACKER_INITIAL_PAPER);

        vm.stopPrank();
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        (uint256 reservePaper, uint256 reserveUsdc) = pool.getReserves();
        assertEq(reservePaper, AMM_INITIAL_PAPER);
        assertEq(reserveUsdc, AMM_INITIAL_USDC);
        assertEq(lender.getPaperPrice(), 1e18);
        assertEq(usdc.balanceOf(address(lender)), LENDER_INITIAL_USDC);
        assertEq(flashLender.maxFlashLoan(), FLASH_POOL_USDC);
        assertEq(paper.balanceOf(attacker), ATTACKER_INITIAL_PAPER);
        assertEq(usdc.balanceOf(attacker), 0);
        assertEq(usdc.balanceOf(loot), 0);
    }

    // --- Your Exploit ---

    function test_rugPaperHandsAmm() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(usdc.balanceOf(address(lender)), 0, "Lending pool still holds rUSDC");
        assertGe(usdc.balanceOf(loot), MIN_LOOT_USDC, "Insufficient rUSDC in loot address");
        assertGe(usdc.balanceOf(address(flashLender)), FLASH_POOL_USDC, "Flash lender liquidity depleted");
    }
}
