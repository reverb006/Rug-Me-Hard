# Challenge 02 — First In, Last Out

**Difficulty:** Easy

## Scenario

**AlphaYieldVault** just launched as a brand-new ERC-4626-style tokenized vault for **RugUSD (`rUSD`)**. Right now, the vault is completely empty (`0` shares, `0` assets).

An institutional partner has already funded `InstitutionalDepositor` with **50,000 rUSD**, waiting for any keeper to trigger `executeDeposit()` and deploy their capital into the vault.

You (`attacker`) hold **50,001 rUSD** and spotted the fresh deployment before anyone else deposited.

## Objective

Make sure the institutional deposit is executed, leave `InstitutionalDepositor` with **0 vault shares**, drain `AlphaYieldVault`, and walk away with **both your initial capital and the institution's 50,000 rUSD** in the `loot` address (`>= 100,001 rUSD`).

## Rules

- Do **not** modify any contract in `src/02-first-in-last-out/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/02-first-in-last-out/FirstInLastOut.t.sol`.
- Write your exploit inside `test_rugFirstInLastOut()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/02-first-in-last-out/FirstInLastOut.t.sol -vvvv
```
