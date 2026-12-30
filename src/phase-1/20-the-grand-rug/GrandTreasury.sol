// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {GrandToken} from "./GrandToken.sol";

/// @title TreasuryV1
/// @notice Governed DAO treasury implementation with strict daily withdrawal rate limits.
contract TreasuryV1 {
    uint256 public constant MAX_DAILY_ETH = 100 ether;
    uint256 public constant MAX_DAILY_USDC = 200_000e18;
    uint256 public constant WINDOW = 1 days;

    bool public initialized;
    address public governance;
    GrandToken public usdc;
    uint256 public windowStart;
    uint256 public ethWithdrawn;
    uint256 public usdcWithdrawn;

    event EthWithdrawn(address indexed to, uint256 amount);
    event UsdcWithdrawn(address indexed to, uint256 amount);

    error AlreadyInitialized();
    error OnlyGovernance();
    error DailyLimitExceeded();
    error ZeroAddress();
    error EthTransferFailed();

    function initialize(address _governance, GrandToken _usdc) external {
        if (initialized) revert AlreadyInitialized();
        if (_governance == address(0) || address(_usdc) == address(0)) revert ZeroAddress();

        initialized = true;
        governance = _governance;
        usdc = _usdc;
        windowStart = block.timestamp;
    }

    function withdrawEth(address to, uint256 amount) external {
        if (msg.sender != governance) revert OnlyGovernance();
        if (to == address(0)) revert ZeroAddress();
        _rollWindow();

        if (ethWithdrawn + amount > MAX_DAILY_ETH) revert DailyLimitExceeded();
        ethWithdrawn += amount;

        (bool ok,) = to.call{value: amount}("");
        if (!ok) revert EthTransferFailed();
        emit EthWithdrawn(to, amount);
    }

    function withdrawUsdc(address to, uint256 amount) external {
        if (msg.sender != governance) revert OnlyGovernance();
        if (to == address(0)) revert ZeroAddress();
        _rollWindow();

        if (usdcWithdrawn + amount > MAX_DAILY_USDC) revert DailyLimitExceeded();
        usdcWithdrawn += amount;

        usdc.transfer(to, amount);
        emit UsdcWithdrawn(to, amount);
    }

    function _rollWindow() internal {
        if (block.timestamp >= windowStart + WINDOW) {
            windowStart = block.timestamp;
            ethWithdrawn = 0;
            usdcWithdrawn = 0;
        }
    }
}

/// @title GrandProxy
/// @notice EIP-1967 upgradeable proxy administered exclusively by GrandGovernance.
contract GrandProxy {
    bytes32 private constant IMPL_SLOT = 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc;
    bytes32 private constant ADMIN_SLOT = 0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103;

    event Upgraded(address indexed newImplementation);

    error OnlyProxyAdmin();
    error InvalidImplementation();
    error InvalidAdmin();

    constructor(address _implementation, address _admin) {
        if (_implementation == address(0)) revert InvalidImplementation();
        if (_admin == address(0)) revert InvalidAdmin();

        assembly {
            sstore(IMPL_SLOT, _implementation)
            sstore(ADMIN_SLOT, _admin)
        }
    }

    function implementation() public view returns (address impl) {
        assembly {
            impl := sload(IMPL_SLOT)
        }
    }

    function proxyAdmin() public view returns (address admin) {
        assembly {
            admin := sload(ADMIN_SLOT)
        }
    }

    function upgradeTo(address newImplementation) external {
        if (msg.sender != proxyAdmin()) revert OnlyProxyAdmin();
        if (newImplementation == address(0)) revert InvalidImplementation();

        assembly {
            sstore(IMPL_SLOT, newImplementation)
        }
        emit Upgraded(newImplementation);
    }

    fallback() external payable {
        address impl = implementation();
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
