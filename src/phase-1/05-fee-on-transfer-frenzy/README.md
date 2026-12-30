# Challenge 05 — Fee-On-Transfer Frenzy

**Difficulty:** Easy

## Scenario

**FrenzyToken (`FRNZ`)** is the latest deflationary meme token that burns **10%** of every standard transfer. To bootstrap trading, the team launched a custom constant-product AMM (**FrenzySwapPool**) and seeded it with **100,000 FRNZ** and **50 ETH** from their tax-exempt deployer wallet — everything balanced out cleanly on day one.

Meanwhile, **FlashEthVault** holds **1,000 ETH** available for zero-fee native ETH flash loans.

You (`attacker`) start with **1 ETH** and **0 FRNZ**.

## Objective

Every `FRNZ` trade torches `10%` into thin air, yet `FrenzySwapPool` keeps bookkeeping like nothing ever burned. Turn that phantom accounting into real ETH — drain `FrenzySwapPool` down to dust (`<= 0.1 ETH`) and stash at least `49.5 ETH` in `loot`.

## Rules

- Do **not** modify any contract in `src/phase-1/05-fee-on-transfer-frenzy/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/05-fee-on-transfer-frenzy/FeeOnTransferFrenzy.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate `admin` or forge balances.
- Write your exploit inside `test_rugFeeOnTransferFrenzy()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/05-fee-on-transfer-frenzy/FeeOnTransferFrenzy.t.sol -vvvv
```
