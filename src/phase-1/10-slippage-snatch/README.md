# Challenge 10 — Slippage Snatch

**Difficulty:** Medium

## Scenario

**SnatchMarket** just deployed a brand-new Compound-style tokenized money market accepting **Snatch USD (`sUSD`)** deposits (currently empty: `0` shares, `0 sUSD`) as collateral for borrowing native **ETH** at **80% LTV** (`1 ETH = 2,000 sUSD`).

The protocol seeded `SnatchMarket` with **50 ETH** in borrowable liquidity, and **FlashSusdPool** offers zero-fee flash loans up to **300,000 sUSD**.

You (`attacker`) start with **100 sUSD** and **0 ETH**.

## Objective

Solidity integer division always rounds down — and in a newly launched market, a single truncated share can hide a mountain of collateral. Turn rounding dust into real ETH: drain all **50 ETH** out of `SnatchMarket` (`0 ETH` left), leave `FlashSusdPool`'s `300,000 sUSD` intact, and stash all **50 ETH** in `loot`.

## Rules

- Do **not** modify any contract in `src/phase-1/10-slippage-snatch/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/10-slippage-snatch/SlippageSnatch.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate `admin` or forge balances.
- Write your exploit inside `test_rugSlippageSnatch()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/10-slippage-snatch/SlippageSnatch.t.sol -vvvv
```
