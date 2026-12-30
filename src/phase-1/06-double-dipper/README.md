# Challenge 06 — Double Dipper

**Difficulty:** Medium

## Scenario

**DipperVault** is a collateralized lending vault where users deposit **Amped Collateral (`AMPX`)** — a callback-enabled ERC-20 valued `1:1` with **Dipper USD (`dUSD`)** — to borrow up to **80% LTV** in `dUSD`.

The protocol treasury seeded `DipperVault` with **200,000 dUSD** in borrowable liquidity, and an honest depositor (`alice`) has **50,000 AMPX** staked inside as collateral.

You (`attacker`) start with **25,000 AMPX** and **0 dUSD**.

## Objective

`DipperVault` bolted a lock onto withdrawals and another lock onto borrows, convinced nobody can double-dip the same collateral. Prove two separate locks aren't better than one — drain every last `dUSD` out of `DipperVault` (`0 dUSD` left) and stash all **200,000 dUSD** in `loot` without touching `alice`'s collateral.

## Rules

- Do **not** modify any contract in `src/phase-1/06-double-dipper/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/06-double-dipper/DoubleDipper.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate `admin` or `alice` or forge balances.
- Write your exploit inside `test_rugDoubleDipper()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/06-double-dipper/DoubleDipper.t.sol -vvvv
```
