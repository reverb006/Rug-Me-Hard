# Challenge 18 — Curveball Compiler

**Difficulty:** Insane

## Scenario

**CurveballPool** is a two-coin StableSwap AMM (`A = 100`, `0.04%` swap fee) pairing native **ETH** (coin `0`) with **CurveETH (`cETH`)** (coin `1`), a 1:1 ETH-pegged synthetic token. Every state-changing entrypoint (`addLiquidity`, `removeLiquidity`, and `exchange`) carries a reentrancy guard — compiled in the exact spirit of Vyper `0.2.15`–`0.3.0`.

Two LPs have seeded the pool with **`1,000 ETH`** and **`1,000 cETH`** (`2,000` LP tokens total, `virtualPrice = 1e18`):

- `alice`: `600 ETH` + `600 cETH` (`1,200` LP)
- `bob`: `400 ETH` + `400 cETH` (`800` LP)

A zero-fee **FlashEthLender** holding **`15,000 ETH`** is also available on-chain. You (`attacker`) start with **`0 ETH`** and **`0 cETH`**.

## Objective

Reentrancy locks only protect an invariant when every function actually shares the *same* lock slot. Break the StableSwap LP supply invariant, drain `CurveballPool` down to **`<= 50 ETH + cETH`** remaining, deliver at least **`1,950 ETH + cETH`** combined into `loot`, and return every borrowed wei to `FlashEthLender`.

## Rules

- Do **not** modify any contract in `src/phase-1/18-curveball-compiler/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/18-curveball-compiler/CurveballCompiler.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate accounts or forge ETH/token balances.
- Write your solution inside `test_rugCurveballCompiler()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/18-curveball-compiler/CurveballCompiler.t.sol -vvvv
```
