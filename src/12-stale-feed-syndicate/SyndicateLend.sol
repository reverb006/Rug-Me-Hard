// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {SyndicateToken} from "./SyndicateToken.sol";
import {SyndicateOracle} from "./SyndicateOracle.sol";

/// @title SyndicateLend
/// @notice Multi-asset lending vault accepting TUNA collateral (75% LTV) to borrow sUSDC (6 dec) and wETH (18 dec).
contract SyndicateLend {
    SyndicateToken public immutable tuna;
    SyndicateToken public immutable susdc;
    SyndicateToken public immutable weth;
    SyndicateOracle public immutable oracle;

    uint256 public constant LTV = 75;

    mapping(address => uint256) public collateralTuna;
    mapping(address => uint256) public debtSusdc;
    mapping(address => uint256) public debtWeth;

    bool private _locked;

    event CollateralDeposited(address indexed user, uint256 tunaAmount);
    event CollateralWithdrawn(address indexed user, uint256 tunaAmount);
    event BorrowedSusdc(address indexed user, uint256 susdcAmount);
    event BorrowedWeth(address indexed user, uint256 wethAmount);

    error Reentrant();
    error ZeroAmount();
    error InsufficientCollateral();
    error InsufficientLiquidity();

    modifier nonReentrant() {
        if (_locked) revert Reentrant();
        _locked = true;
        _;
        _locked = false;
    }

    constructor(SyndicateToken _tuna, SyndicateToken _susdc, SyndicateToken _weth, SyndicateOracle _oracle) {
        tuna = _tuna;
        susdc = _susdc;
        weth = _weth;
        oracle = _oracle;
    }

    function depositCollateral(uint256 tunaAmount) external nonReentrant {
        if (tunaAmount == 0) revert ZeroAmount();

        tuna.transferFrom(msg.sender, address(this), tunaAmount);
        collateralTuna[msg.sender] += tunaAmount;

        emit CollateralDeposited(msg.sender, tunaAmount);
    }

    function withdrawCollateral(uint256 tunaAmount) external nonReentrant {
        if (tunaAmount == 0) revert ZeroAmount();
        if (collateralTuna[msg.sender] < tunaAmount) revert InsufficientCollateral();

        uint256 remainingTuna = collateralTuna[msg.sender] - tunaAmount;
        uint256 remainingUsd18 = (remainingTuna * oracle.getPriceUsd18(address(tuna))) / 1e18;
        if (debtValueUsd18(msg.sender) * 100 > remainingUsd18 * LTV) {
            revert InsufficientCollateral();
        }

        collateralTuna[msg.sender] = remainingTuna;
        tuna.transfer(msg.sender, tunaAmount);

        emit CollateralWithdrawn(msg.sender, tunaAmount);
    }

    function borrowSusdc(uint256 susdcAmount) external nonReentrant {
        if (susdcAmount == 0) revert ZeroAmount();
        if (susdc.balanceOf(address(this)) < susdcAmount) revert InsufficientLiquidity();

        uint256 newDebtUsd18 = debtValueUsd18(msg.sender) + (susdcAmount * 1e12);
        if (newDebtUsd18 * 100 > collateralValueUsd18(msg.sender) * LTV) {
            revert InsufficientCollateral();
        }

        debtSusdc[msg.sender] += susdcAmount;
        susdc.transfer(msg.sender, susdcAmount);

        emit BorrowedSusdc(msg.sender, susdcAmount);
    }

    function borrowWeth(uint256 wethAmount) external nonReentrant {
        if (wethAmount == 0) revert ZeroAmount();
        if (weth.balanceOf(address(this)) < wethAmount) revert InsufficientLiquidity();

        uint256 wethPrice = oracle.getPriceUsd18(address(weth));
        uint256 newDebtUsd18 = debtValueUsd18(msg.sender) + ((wethAmount * wethPrice) / 1e18);
        if (newDebtUsd18 * 100 > collateralValueUsd18(msg.sender) * LTV) {
            revert InsufficientCollateral();
        }

        debtWeth[msg.sender] += wethAmount;
        weth.transfer(msg.sender, wethAmount);

        emit BorrowedWeth(msg.sender, wethAmount);
    }

    function collateralValueUsd18(address user) public view returns (uint256) {
        return (collateralTuna[user] * oracle.getPriceUsd18(address(tuna))) / 1e18;
    }

    function debtValueUsd18(address user) public view returns (uint256) {
        uint256 susdcUsd18 = debtSusdc[user] * 1e12;
        uint256 wethUsd18 = (debtWeth[user] * oracle.getPriceUsd18(address(weth))) / 1e18;
        return susdcUsd18 + wethUsd18;
    }

    function maxBorrowUsd18(address user) external view returns (uint256) {
        uint256 limit = (collateralValueUsd18(user) * LTV) / 100;
        uint256 debt = debtValueUsd18(user);
        return limit > debt ? limit - debt : 0;
    }
}
