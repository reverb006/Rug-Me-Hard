# Challenge 07 — Ghost Liquidity

**Difficulty:** Medium

## Scenario

**GhostPool** is a Curve-style `1:1` liquidity pool pairing native **ETH** with **Ghost ETH (`gETH`)**, a `1:1` ETH-backed liquid token. Liquidity providers earn **`gLP`** shares and can query `GhostPool.getVirtualPrice()` to check the ETH value of each LP share. The pool is locked with a `nonReentrant` guard on every state-mutating function and starts seeded with **50 ETH** and **50 gETH** (`100 gLP` total supply).

Downstream, **GhostLend** accepts `gLP` as collateral (valued directly through `GhostPool.getVirtualPrice()`) and lets borrowers draw native **ETH** up to **80% LTV**. It holds **50 ETH** in borrowable liquidity.

Meanwhile, **FlashEthLender** offers zero-fee native ETH flash loans up to **1,000 ETH**.

You (`attacker`) start with **15 ETH**.

## Objective

Both `GhostPool` and `GhostLend` locked their front doors with `nonReentrant`, so nobody can re-enter a pool mutation — right? Find the phantom moment when `GhostPool`'s price oracle sees ghosts, drain all **50 ETH** out of `GhostLend` (`0 ETH` left), return the flash lender's liquidity intact, and stash at least **50 ETH** in `loot`.

## Rules

- Do **not** modify any contract in `src/phase-1/07-ghost-liquidity/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/07-ghost-liquidity/GhostLiquidity.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate `admin` or forge balances.
- Write your exploit inside `test_rugGhostLiquidity()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/07-ghost-liquidity/GhostLiquidity.t.sol -vvvv
```
