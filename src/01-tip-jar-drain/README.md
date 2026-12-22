# Challenge 01 — Tip Jar Drain

**Difficulty:** Easy

## Scenario

**TipJarVault** is a simple on-chain tipping vault where supporters deposit ETH to tip their favorite Web3 builders. To prevent sudden bank runs, the team added a `5 ETH` per-withdrawal cap and shipped a quick gas optimization in `withdraw()`.

Right now, the vault holds **50 ETH** from early supporters.

You start with **1 ETH** in your wallet.

## Objective

Drain **all ETH** from `TipJarVault` and transfer the stolen funds to the `recovery` address.

## Rules

- Do **not** modify `src/01-tip-jar-drain/TipJarVault.sol`.
- Do **not** modify `setUp()`, `checkSolvedByPlayer`, or `_isSolved()` in `test/01-tip-jar-drain/TipJarDrain.t.sol`.
- Write your solution inside `test_tipJarDrain()` (you may deploy helper contracts in your test).

## Run

```bash
forge test --match-path test/01-tip-jar-drain/TipJarDrain.t.sol -vvvv
```
