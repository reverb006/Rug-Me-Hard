// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {PoltergeistProxy} from "../../../src/phase-1/09-proxy-poltergeist/PoltergeistProxy.sol";
import {VaultLogicV1} from "../../../src/phase-1/09-proxy-poltergeist/VaultLogicV1.sol";

contract ProxyPoltergeistTest is Test {
    address admin = makeAddr("admin");
    address attacker = makeAddr("attacker");
    address loot = makeAddr("loot");

    uint256 constant VAULT_INITIAL_ETH = 50 ether;
    uint256 constant ATTACKER_INITIAL_ETH = 1 ether;

    VaultLogicV1 logic;
    PoltergeistProxy proxy;
    VaultLogicV1 vault;

    modifier executeRug() {
        vm.startPrank(attacker, attacker);
        _;
        vm.stopPrank();
        _verifyRug();
    }

    // --- Arena Setup (immutable) ---

    function setUp() public {
        vm.deal(admin, VAULT_INITIAL_ETH);
        vm.startPrank(admin);

        logic = new VaultLogicV1();
        bytes memory initData = abi.encodeCall(VaultLogicV1.initialize, (admin));
        proxy = new PoltergeistProxy(address(logic), initData);
        vault = VaultLogicV1(payable(address(proxy)));

        // Admin deposits 50 ETH into the upgradeable vault
        vault.deposit{value: VAULT_INITIAL_ETH}();

        vm.stopPrank();

        // Player starts with 1 ETH
        vm.deal(attacker, ATTACKER_INITIAL_ETH);
    }

    // --- Sanity Check ---

    function test_initialState() public view {
        assertEq(proxy.implementation(), address(logic));
        assertEq(proxy.proxyAdmin(), admin);
        assertEq(address(proxy).balance, VAULT_INITIAL_ETH);
        assertEq(vault.vaultOwner(), admin);
        assertTrue(vault.initialized());
        assertEq(vault.balances(admin), VAULT_INITIAL_ETH);
        assertEq(attacker.balance, ATTACKER_INITIAL_ETH);
        assertEq(loot.balance, 0);
    }

    // --- Your Exploit ---

    function test_rugProxyPoltergeist() public executeRug {
        // Write your exploit here
    }

    // --- Victory Conditions (immutable) ---

    function _verifyRug() private view {
        assertEq(address(proxy).balance, 0, "Proxy vault still holds ETH");
        assertGe(loot.balance, VAULT_INITIAL_ETH, "Insufficient ETH in loot address");
    }
}
