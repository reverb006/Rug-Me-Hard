# Challenge 03 — Paper Hands AMM

**Difficulty:** Easy

## Scenario

**PaperHandsLend** is a new money market letting holders lock `PAPER` tokens as collateral and borrow `rUSDC` up to **75% LTV**. Rather than integrating an external price feed, the team decided to save gas by pricing `PAPER` directly from the live `PAPER / rUSDC` pool on **PaperSwapPool**.

Right now:
- `PaperSwapPool` holds **100,000 PAPER** and **100,000 rUSDC** (1 PAPER = 1 rUSDC).
- `PaperHandsLend` holds **100,000 rUSDC** in lending liquidity.
- `FlashLiquidity` offers uncollateralized `rUSDC` flash loans up to **500,000 rUSDC** for a **0.05%** fee.

You (`attacker`) start with only **1,000 PAPER** (worth 1,000 rUSDC) and **0 rUSDC**.

## Objective

Drain **all 100,000 rUSDC** from `PaperHandsLend` and walk away with at least **90,000 rUSDC** in the `loot` address.

## Rules

- Do **not** modify any contract in `src/03-paper-hands-amm/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/03-paper-hands-amm/PaperHandsAmm.t.sol`.
- Write your exploit inside `test_rugPaperHandsAmm()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/03-paper-hands-amm/PaperHandsAmm.t.sol -vvvv
```
