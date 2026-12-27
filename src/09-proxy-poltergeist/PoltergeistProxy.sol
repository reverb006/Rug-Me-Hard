// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title PoltergeistProxy
/// @notice Minimal upgradeable delegatecall proxy holding treasury ETH.
contract PoltergeistProxy {
    address public implementation;
    address public proxyAdmin;

    event Upgraded(address indexed newImplementation);
    event AdminChanged(address indexed previousAdmin, address indexed newAdmin);

    error OnlyProxyAdmin();
    error InvalidImplementation();
    error ZeroAddress();
    error InitFailed();

    constructor(address _implementation, bytes memory _initData) payable {
        if (_implementation == address(0) || _implementation.code.length == 0) {
            revert InvalidImplementation();
        }

        implementation = _implementation;
        proxyAdmin = msg.sender;

        if (_initData.length > 0) {
            (bool ok,) = _implementation.delegatecall(_initData);
            if (!ok) revert InitFailed();
        }
    }

    function upgradeTo(address newImplementation) external {
        if (msg.sender != proxyAdmin) revert OnlyProxyAdmin();
        if (newImplementation == address(0) || newImplementation.code.length == 0) {
            revert InvalidImplementation();
        }

        implementation = newImplementation;
        emit Upgraded(newImplementation);
    }

    function changeAdmin(address newAdmin) external {
        if (msg.sender != proxyAdmin) revert OnlyProxyAdmin();
        if (newAdmin == address(0)) revert ZeroAddress();

        address previous = proxyAdmin;
        proxyAdmin = newAdmin;
        emit AdminChanged(previous, newAdmin);
    }

    fallback() external payable {
        address impl = implementation;
        assembly {
            calldatacopy(0, 0, calldatasize())
            let result := delegatecall(gas(), impl, 0, calldatasize(), 0, 0)
            returndatacopy(0, 0, returndatasize())
            switch result
            case 0 { revert(0, returndatasize()) }
            default { return(0, returndatasize()) }
        }
    }

    receive() external payable {}
}
