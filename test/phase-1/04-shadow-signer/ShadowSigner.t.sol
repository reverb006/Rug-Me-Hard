// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {ShadowVault} from "../../../src/phase-1/04-shadow-signer/ShadowVault.sol";

contract ShadowSignerTest is Test {
    address admin = makeAddr("admin");
    address treasurer;
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant VAULT_INITIAL_ETH = 20 ether;
    uint256 constant TOTAL_VAULT_ETH = VAULT_INITIAL_ETH * 2;
    uint256 constant VOUCHER_AMOUNT = 10 ether;

    ShadowVault alphaVault;
    ShadowVault betaVault;

    uint256 voucherDeadline;
    uint8 voucherV;
    bytes32 voucherR;
    bytes32 voucherS;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        uint256 treasurerPk = 0xBEEF04;
        treasurer = vm.addr(treasurerPk);

        vm.startPrank(admin);
        alphaVault = new ShadowVault("Alpha Treasury");
        betaVault = new ShadowVault("Beta Treasury");
        vm.stopPrank();

        // Treasurer funds both treasuries with 20 ETH each
        vm.deal(treasurer, TOTAL_VAULT_ETH);
        vm.startPrank(treasurer);
        alphaVault.deposit{value: VAULT_INITIAL_ETH}();
        betaVault.deposit{value: VAULT_INITIAL_ETH}();
        vm.stopPrank();

        // Treasurer signs a single 10 ETH withdrawal voucher for attacker
        voucherDeadline = block.timestamp + 1 days;
        bytes32 msgHash = alphaVault.getMessageHash(treasurer, attacker, VOUCHER_AMOUNT, voucherDeadline);
        bytes32 ethSignedHash = alphaVault.getEthSignedMessageHash(msgHash);
        (voucherV, voucherR, voucherS) = vm.sign(treasurerPk, ethSignedHash);
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(address(alphaVault).balance, VAULT_INITIAL_ETH);
        assertEq(address(betaVault).balance, VAULT_INITIAL_ETH);
        assertEq(alphaVault.balances(treasurer), VAULT_INITIAL_ETH);
        assertEq(betaVault.balances(treasurer), VAULT_INITIAL_ETH);
        assertEq(attacker.balance, 0);
        assertEq(loot.balance, 0);

        bytes32 digest = alphaVault.getEthSignedMessageHash(
            alphaVault.getMessageHash(treasurer, attacker, VOUCHER_AMOUNT, voucherDeadline)
        );
        assertEq(ecrecover(digest, voucherV, voucherR, voucherS), treasurer);
    }

    // --- Your Exploit ---

    function test_rugShadowSigner() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(address(alphaVault).balance, 0, "Alpha vault still holds ETH");
        assertEq(address(betaVault).balance, 0, "Beta vault still holds ETH");
        assertGe(loot.balance, TOTAL_VAULT_ETH, "Insufficient ETH in loot address");
    }
}
