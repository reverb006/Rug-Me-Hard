# Challenge 01 — Tip Jar Drain

**Difficulty:** Easy

## Scenario

**TipJarVault** is an on-chain tipping vault where supporters deposit ETH to tip their favorite Web3 builders. To slow down bank runs, the team added a `5 ETH` per-withdrawal cap and shipped a quick gas optimization in `withdraw()`.

Right now, the vault holds **50 ETH** from early supporters.

You (`attacker`) start with **1 ETH**.

## Objective

The devs swear nobody can pull more than `5 ETH` at a time and bragged about their "gas-optimized" withdrawal math. Prove them wrong — leave `TipJarVault` bone dry and stash the whole bag in `loot`.

## Rules

- Do **not** modify `src/phase-1/01-tip-jar-drain/TipJarVault.sol`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/01-tip-jar-drain/TipJarDrain.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate `admin`/supporters or forge ETH.
- Write your exploit inside `test_rugTipJar()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/01-tip-jar-drain/TipJarDrain.t.sol -vvvv
```
