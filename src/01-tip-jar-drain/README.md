# Challenge 01 — Tip Jar Drain

**Difficulty:** Easy

## Scenario

**TipJarVault** is an on-chain tipping vault where supporters deposit ETH to tip their favorite Web3 builders. To slow down bank runs, the team added a `5 ETH` per-withdrawal cap and shipped a quick gas optimization in `withdraw()`.

Right now, the vault holds **50 ETH** from early supporters.

You (`attacker`) start with **1 ETH**.

## Objective

Drain **all ETH** from `TipJarVault` and send the stolen funds to the `loot` address.

## Rules

- Do **not** modify `src/01-tip-jar-drain/TipJarVault.sol`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/01-tip-jar-drain/TipJarDrain.t.sol`.
- Write your exploit inside `test_rugTipJar()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/01-tip-jar-drain/TipJarDrain.t.sol -vvvv
```
