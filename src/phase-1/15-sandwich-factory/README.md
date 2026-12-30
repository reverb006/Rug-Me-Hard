# Challenge 15 — Sandwich Factory

**Difficulty:** Hard

## Scenario

**FactoryCLMM** is a concentrated liquidity AMM pairing **sWETH** (`token0`) and **sUSDC** (`token1`) across discrete sqrt-price ticks from `10` (`$100 / sWETH`) to `250` (`$62,500 / sWETH`, tick spacing `10`). The pool currently trades at `sqrtPrice = 50e18` (`1 sWETH = 2,500 sUSDC`), backed by:

- **Passive full-range base liquidity** (`[10, 250]`, `L = 500e18`): `8 sWETH` and `20,000 sUSDC`.
- **SandwichVault** — an automated liquidity manager holding deposits from `alice` and `bob` in a tight active range (`[40, 60]`, `L = 120,000e18`): **`400 sWETH`** and **`1,200,000 sUSDC`** (`$2,200,000` total TVL at fair price).

Whenever the pool moves out of `SandwichVault`'s active tick range, anyone may call `rebalance()` (subject to a 1-hour cooldown) to withdraw the single-sided position, rebalance to a 50/50 split with a 2% slippage guard, and redeploy into a newly centered `±10` tick range. A zero-fee **FlashLender** holding `2,000 sWETH` and `5,000,000 sUSDC` is also live on-chain.

You (`attacker`) start with **`0 sWETH`** and **`0 sUSDC`**.

## Objective

A 2% slippage cap looks tight on paper — until you ask *which* price it anchors to and *whose* liquidity catches the rebalance swap. Outsmart the active range manager, extract at least **`$2,000,000`** of fair-value tokens (`sWETH * 2,500 + sUSDC`) into `loot` while shrinking `SandwichVault`'s remaining value below **`$200,000`**, and return every borrowed token to `FlashLender`.

## Rules

- Do **not** modify any contract in `src/phase-1/15-sandwich-factory/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/15-sandwich-factory/SandwichFactory.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.warp`, `vm.store`, etc.) to impersonate accounts, skip cooldowns, or mint balances.
- Write your solution inside `test_rugSandwichFactory()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/15-sandwich-factory/SandwichFactory.t.sol -vvvv
```
