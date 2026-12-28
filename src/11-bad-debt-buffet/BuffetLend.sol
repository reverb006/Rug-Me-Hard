// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {BuffetERC20} from "./BuffetERC20.sol";

/// @title BuffetLend
/// @notice Lending market backed by wETH collateral, bUSD debt, and a protocol bad-debt insurance reserve.
contract BuffetLend {
    BuffetERC20 public immutable weth;
    BuffetERC20 public immutable busd;
    address public immutable owner;

    uint256 public constant ETH_PRICE_BUSD = 2_000;
    uint256 public constant MAX_LTV = 85;
    uint256 public constant LIQ_THRESHOLD = 85;
    uint256 public constant LIQ_BONUS = 20;
    uint256 public constant BORROW_FEE_BPS = 100;

    uint256 public insuranceReserveWeth;

    mapping(address => uint256) public collateralOf;
    mapping(address => uint256) public debtOf;

    bool private _locked;

    event InsuranceFunded(uint256 amount);
    event CollateralDeposited(address indexed user, uint256 wethAmount);
    event CollateralWithdrawn(address indexed user, uint256 wethAmount);
    event Borrowed(address indexed user, uint256 busdAmount, uint256 fee);
    event Repaid(address indexed user, uint256 busdAmount);
    event Liquidated(
        address indexed liquidator, address indexed borrower, uint256 repaidBusd, uint256 seizedWeth, uint256 covered
    );

    error OnlyOwner();
    error Reentrant();
    error ZeroAmount();
    error InsufficientCollateral();
    error InsufficientLiquidity();
    error ExceedsDebt();
    error CannotSelfLiquidate();
    error PositionHealthy();
    error NoCollateralToSeize();

    modifier nonReentrant() {
        if (_locked) revert Reentrant();
        _locked = true;
        _;
        _locked = false;
    }

    constructor(BuffetERC20 _weth, BuffetERC20 _busd) {
        weth = _weth;
        busd = _busd;
        owner = msg.sender;
    }

    function fundInsurance(uint256 wethAmount) external nonReentrant {
        if (msg.sender != owner) revert OnlyOwner();
        if (wethAmount == 0) revert ZeroAmount();

        weth.transferFrom(msg.sender, address(this), wethAmount);
        insuranceReserveWeth += wethAmount;

        emit InsuranceFunded(wethAmount);
    }

    function depositCollateral(uint256 wethAmount) external nonReentrant {
        if (wethAmount == 0) revert ZeroAmount();

        weth.transferFrom(msg.sender, address(this), wethAmount);
        collateralOf[msg.sender] += wethAmount;

        emit CollateralDeposited(msg.sender, wethAmount);
    }

    function withdrawCollateral(uint256 wethAmount) external nonReentrant {
        if (wethAmount == 0) revert ZeroAmount();
        if (collateralOf[msg.sender] < wethAmount) revert InsufficientCollateral();

        uint256 remainingWeth = collateralOf[msg.sender] - wethAmount;
        uint256 remainingValueBusd = remainingWeth * ETH_PRICE_BUSD;
        if (debtOf[msg.sender] * 100 > remainingValueBusd * MAX_LTV) {
            revert InsufficientCollateral();
        }

        collateralOf[msg.sender] = remainingWeth;
        weth.transfer(msg.sender, wethAmount);

        emit CollateralWithdrawn(msg.sender, wethAmount);
    }

    function borrow(uint256 busdAmount) external nonReentrant {
        if (busdAmount == 0) revert ZeroAmount();
        if (busd.balanceOf(address(this)) < busdAmount) revert InsufficientLiquidity();

        uint256 collateralValueBusd = collateralOf[msg.sender] * ETH_PRICE_BUSD;
        if ((debtOf[msg.sender] + busdAmount) * 100 > collateralValueBusd * MAX_LTV) {
            revert InsufficientCollateral();
        }

        uint256 fee = (busdAmount * BORROW_FEE_BPS) / 10_000;
        debtOf[msg.sender] += busdAmount + fee;

        busd.transfer(msg.sender, busdAmount);
        emit Borrowed(msg.sender, busdAmount, fee);
    }

    function repay(uint256 busdAmount) external nonReentrant {
        if (busdAmount == 0) revert ZeroAmount();
        if (busdAmount > debtOf[msg.sender]) revert ExceedsDebt();

        busd.transferFrom(msg.sender, address(this), busdAmount);
        debtOf[msg.sender] -= busdAmount;

        emit Repaid(msg.sender, busdAmount);
    }

    function liquidate(address borrower, uint256 repayBusd) external nonReentrant {
        if (borrower == msg.sender) revert CannotSelfLiquidate();
        if (repayBusd == 0) revert ZeroAmount();
        if (collateralOf[borrower] == 0) revert NoCollateralToSeize();
        if (!isLiquidatable(borrower)) revert PositionHealthy();
        if (repayBusd > debtOf[borrower]) revert ExceedsDebt();

        busd.transferFrom(msg.sender, address(this), repayBusd);
        debtOf[borrower] -= repayBusd;

        uint256 seizeWeth = (repayBusd * (100 + LIQ_BONUS)) / (100 * ETH_PRICE_BUSD);
        uint256 covered = 0;

        if (seizeWeth > collateralOf[borrower]) {
            uint256 shortfall = seizeWeth - collateralOf[borrower];
            covered = shortfall <= insuranceReserveWeth ? shortfall : insuranceReserveWeth;
            seizeWeth = collateralOf[borrower] + covered;
            collateralOf[borrower] = 0;
            insuranceReserveWeth -= covered;
        } else {
            collateralOf[borrower] -= seizeWeth;
        }

        weth.transfer(msg.sender, seizeWeth);
        emit Liquidated(msg.sender, borrower, repayBusd, seizeWeth, covered);
    }

    function isLiquidatable(address user) public view returns (bool) {
        uint256 collateralValueBusd = collateralOf[user] * ETH_PRICE_BUSD;
        return debtOf[user] * 100 > collateralValueBusd * LIQ_THRESHOLD;
    }

    function maxBorrowable(address user) external view returns (uint256) {
        uint256 limit = (collateralOf[user] * ETH_PRICE_BUSD * MAX_LTV) / 100;
        uint256 debt = debtOf[user];
        return limit > debt ? limit - debt : 0;
    }
}
