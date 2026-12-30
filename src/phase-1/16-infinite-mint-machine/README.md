# Challenge 16 — Infinite Mint Machine

**Difficulty:** Insane

## Scenario

**InfiniteLend** is a high-efficiency single-asset lending market for **Mint USD (`mUSD`)** modeled around dual deposit/debt accounting (`eBalance` / `dBalance`). To let advanced traders open leveraged positions in a single call, the pool offers self-collateralized `mint()` (which mints matching deposit shares and debt under a `96%` collateral factor and `98%` borrow factor), reverse Dutch-auction soft liquidations (scaling up to a `20%` collateral discount with a `1.25x` target health cap and a self-liquidation block), and a `donateToReserves()` helper for contributors strengthening protocol reserves.

Two LPs have funded the lending pool with **`10,000,000 mUSD`**:

- `alice`: **`6,000,000 mUSD`** deposited
- `bob`: **`4,000,000 mUSD`** deposited

A **FlashLender** holding **`20,000,000 mUSD`** (charging a `0.09%` flash loan fee) is also deployed on-chain. You (`attacker`) start with **`0 mUSD`**.

## Objective

Generosity is supposed to strengthen a lending market — not turn its own soft-liquidation engine into an infinite withdrawal printer. Empty every last wei of `mUSD` out of `InfiniteLend` (`0 mUSD` remaining), land at least **`9,950,000 mUSD`** in `loot`, and repay `FlashLender` in full.

## Rules

- Do **not** modify any contract in `src/phase-1/16-infinite-mint-machine/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/16-infinite-mint-machine/InfiniteMintMachine.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate accounts or forge balances.
- Write your solution inside `test_rugInfiniteMintMachine()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/16-infinite-mint-machine/InfiniteMintMachine.t.sol -vvvv
```
