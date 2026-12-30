// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {CallbackToken} from "./CallbackToken.sol";
import {StableCoin} from "./StableCoin.sol";

/// @title DipperVault
/// @notice Collateralized lending vault accepting AMPX collateral (1:1 with dUSD) at 80% LTV.
contract DipperVault {
    CallbackToken public immutable ampx;
    StableCoin public immutable dusd;

    uint256 public constant LTV = 80;

    mapping(address => uint256) public collateralOf;
    mapping(address => uint256) public debtOf;

    bool private _withdrawLocked;
    bool private _borrowLocked;

    event CollateralDeposited(address indexed user, uint256 amount);
    event CollateralWithdrawn(address indexed user, uint256 amount);
    event Borrowed(address indexed user, uint256 amount);
    event Repaid(address indexed user, uint256 amount);

    error ZeroAmount();
    error InsufficientCollateral();
    error InsufficientLiquidity();
    error ExceedsDebt();
    error WithdrawLocked();
    error BorrowLocked();

    modifier nonReentrantWithdraw() {
        if (_withdrawLocked) revert WithdrawLocked();
        _withdrawLocked = true;
        _;
        _withdrawLocked = false;
    }

    modifier nonReentrantBorrow() {
        if (_borrowLocked) revert BorrowLocked();
        _borrowLocked = true;
        _;
        _borrowLocked = false;
    }

    constructor(CallbackToken _ampx, StableCoin _dusd) {
        ampx = _ampx;
        dusd = _dusd;
    }

    function depositCollateral(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();

        ampx.transferFrom(msg.sender, address(this), amount);
        collateralOf[msg.sender] += amount;

        emit CollateralDeposited(msg.sender, amount);
    }

    function withdrawCollateral(uint256 amount) external nonReentrantWithdraw {
        if (amount == 0) revert ZeroAmount();
        if (collateralOf[msg.sender] < amount) revert InsufficientCollateral();

        uint256 remainingCollateral = collateralOf[msg.sender] - amount;
        if (debtOf[msg.sender] * 100 > remainingCollateral * LTV) {
            revert InsufficientCollateral();
        }

        ampx.transfer(msg.sender, amount);
        collateralOf[msg.sender] -= amount;

        emit CollateralWithdrawn(msg.sender, amount);
    }

    function borrow(uint256 amount) external nonReentrantBorrow {
        if (amount == 0) revert ZeroAmount();
        if (dusd.balanceOf(address(this)) < amount) revert InsufficientLiquidity();

        uint256 newDebt = debtOf[msg.sender] + amount;
        if (newDebt * 100 > collateralOf[msg.sender] * LTV) {
            revert InsufficientCollateral();
        }

        debtOf[msg.sender] = newDebt;
        dusd.transfer(msg.sender, amount);

        emit Borrowed(msg.sender, amount);
    }

    function repay(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        if (amount > debtOf[msg.sender]) revert ExceedsDebt();

        dusd.transferFrom(msg.sender, address(this), amount);
        debtOf[msg.sender] -= amount;

        emit Repaid(msg.sender, amount);
    }

    function maxBorrowable(address user) external view returns (uint256) {
        uint256 limit = (collateralOf[user] * LTV) / 100;
        uint256 debt = debtOf[user];
        return limit > debt ? limit - debt : 0;
    }

    function availableLiquidity() external view returns (uint256) {
        return dusd.balanceOf(address(this));
    }
}
