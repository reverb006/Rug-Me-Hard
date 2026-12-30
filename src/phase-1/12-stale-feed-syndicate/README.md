# Challenge 12 — Stale Feed Syndicate

**Difficulty:** Hard

## Scenario

A death-spiral market crash just obliterated **TunaToken (`TUNA`)** from `$10.00` down to **`$0.001`** on **CrashSwapPool** (`10,000,000 TUNA` / `10,000 sUSDC`).

Meanwhile, **SyndicateLend** — an L2 lending market holding **200,000 sUSDC** (`6` decimals) and **50 wETH** (`18` decimals, priced at `$2,000`) — values `TUNA` collateral at **75% LTV** using **SyndicateOracle** backed by Chainlink-style `AggregatorV3` feeds. During the crash, the L2 sequencer restarted just 5 minutes ago and `tunaUsdFeed` slammed straight into its hardcoded `minAnswer` floor (`$0.10`), freezing stale updates 4 hours ago.

You (`attacker`) start with **2,000 sUSDC**, **0 TUNA**, and **0 wETH**.

## Objective

The market already knows `TUNA` is practically worthless, yet `SyndicateOracle` is still living in a `$0.10` fantasy world. Drain **every last `sUSDC` and `wETH`** out of `SyndicateLend` (`0 sUSDC` and `0 wETH` left), and stash at least **185,000 sUSDC** and all **50 wETH** in `loot`.

## Rules

- Do **not** modify any contract in `src/phase-1/12-stale-feed-syndicate/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/12-stale-feed-syndicate/StaleFeedSyndicate.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.warp`, `vm.store`, etc.) to impersonate `admin` or alter oracle feeds.
- Write your exploit inside `test_rugStaleFeedSyndicate()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/12-stale-feed-syndicate/StaleFeedSyndicate.t.sol -vvvv
```
