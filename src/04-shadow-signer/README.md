# Challenge 04 — Shadow Signer

**Difficulty:** Easy

## Scenario

A DAO treasurer manages two separate **ShadowVault** treasuries — **Alpha Treasury** and **Beta Treasury** — each holding **20 ETH** (**40 ETH** total). Both vaults allow gasless withdrawals via off-chain ECDSA vouchers (`withdrawWithSignature`), and track spent signatures to stop replays.

To reward you for a community contribution, the treasurer signed a **single 10 ETH voucher** (`voucherV`, `voucherR`, `voucherS`) authorizing you (`attacker`) to claim **10 ETH** before `voucherDeadline`.

You start with **0 ETH** and that one signed voucher.

## Objective

Drain **all 40 ETH** across both `alphaVault` and `betaVault` and transfer the entire **40 ETH** to the `loot` address.

## Rules

- Do **not** modify `src/04-shadow-signer/ShadowVault.sol`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/04-shadow-signer/ShadowSigner.t.sol`.
- Do **not** access `treasurerPk` inside your exploit — you only have the public signed voucher (`voucherV`, `voucherR`, `voucherS`).
- Write your exploit inside `test_rugShadowSigner()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/04-shadow-signer/ShadowSigner.t.sol -vvvv
```
