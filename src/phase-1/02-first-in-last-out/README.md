# Challenge 02 — First In, Last Out

**Difficulty:** Easy

## Scenario

**AlphaYieldVault** just launched as a brand-new ERC-4626-style tokenized vault for **RugUSD (`rUSD`)**. Right now, the vault is completely empty (`0` shares, `0` assets).

An institutional partner has already funded `InstitutionalDepositor` with **50,000 rUSD**, waiting for any keeper to trigger `executeDeposit()` and deploy their capital into the vault.

You (`attacker`) hold **50,001 rUSD** and spotted the fresh deployment before anyone else deposited.

## Objective

Suit-and-tie money is lined up to ape into `AlphaYieldVault`, and you beat them to the door. Let the institutional deposit go through, make sure their `50,000 rUSD` ends up in your pocket instead of theirs, leave the vault empty, and bounce to `loot` with the entire stack.

## Rules

- Do **not** modify any contract in `src/phase-1/02-first-in-last-out/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/02-first-in-last-out/FirstInLastOut.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate `admin` or manipulate storage/balances.
- Write your exploit inside `test_rugFirstInLastOut()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/02-first-in-last-out/FirstInLastOut.t.sol -vvvv
```
