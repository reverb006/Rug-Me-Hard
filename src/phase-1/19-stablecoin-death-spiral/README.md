# Challenge 19 — Stablecoin Death Spiral

**Difficulty:** Insane

## Scenario

**SpiralTreasury** powers a fractional-reserve dual-token algorithmic stablecoin (**`SPIRAL`**, pegged to `$1.00`) backed by hard **`sUSDC`** collateral and a reflexive governance share token (**`TITAN`**). The treasury starts at an **`80%` collateral ratio** (`5,000,000 sUSDC` backing `6,250,000 SPIRAL` in circulation) and adjusts its collateral ratio dynamically (`±20%` per 10-minute cooldown, bounded between `20%` and `100%`) using two 10-minute **TwapOracle** feeds reading Uniswap V2–style cumulative prices:

- **TitanPool (`TITAN` / `sUSDC`):** `500,000 TITAN` and `500,000 sUSDC` (`spot = twap = $1.00 / TITAN`).
- **SpiralPool (`SPIRAL` / `sUSDC`):** `1,000,000 SPIRAL` and `1,000,000 sUSDC` (`spot = twap = $1.00 / SPIRAL`).

Every `mint()` deposits `CR%` in `sUSDC` and burns `(100 - CR)%` worth of `TITAN` priced at `titanOracle.twapPrice()`; every `redeem()` burns `SPIRAL` for `CR%` in `sUSDC` plus newly minted `(100 - CR)%` worth of `TITAN`.

You (`attacker`) enter as a well-capitalized DeFi trader holding **`1,000,000 sUSDC`**, `0 SPIRAL`, and `0 TITAN`.

## Objective

A lagging TWAP and a reflexive collateral ratio turn an algorithmic stablecoin into a one-way ratchet against its own treasury. Orchestrate a multi-block peg manipulation and mint/redeem death spiral to drain every last wei of **`5,000,000 sUSDC`** out of `SpiralTreasury` (`0 sUSDC` remaining) and land at least **`5,500,000 sUSDC`** in `loot`.

## Rules

- Do **not** modify any contract in `src/phase-1/19-stablecoin-death-spiral/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/19-stablecoin-death-spiral/StablecoinDeathSpiral.t.sol`.
- You **may** advance block timestamps (`vm.warp` / `skip`) between transactions to simulate multi-block TWAP execution, but do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate accounts or forge balances.
- Write your solution inside `test_rugStablecoinDeathSpiral()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/19-stablecoin-death-spiral/StablecoinDeathSpiral.t.sol -vvvv
```
