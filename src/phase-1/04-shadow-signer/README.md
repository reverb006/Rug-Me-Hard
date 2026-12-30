# Challenge 04 — Shadow Signer

**Difficulty:** Easy

## Scenario

A DAO treasurer manages two separate **ShadowVault** treasuries — **Alpha Treasury** and **Beta Treasury** — each holding **20 ETH** (**40 ETH** total). Both vaults allow gasless withdrawals via off-chain ECDSA vouchers (`withdrawWithSignature`), and track spent signatures to stop replays.

To reward you for a community contribution, the treasurer signed a **single 10 ETH voucher** (`voucherV`, `voucherR`, `voucherS`) authorizing you (`attacker`) to claim **10 ETH** before `voucherDeadline`.

You start with **0 ETH** and that one signed voucher.

## Objective

The treasurer thought they only signed off on `10 ETH` — cute. Stretch that single voucher until both `alphaVault` and `betaVault` hit `0 ETH`, and move all `40 ETH` straight into `loot`.

## Rules

- Do **not** modify `src/phase-1/04-shadow-signer/ShadowVault.sol`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/04-shadow-signer/ShadowSigner.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, `vm.sign`, etc.) to impersonate `admin`/`treasurer` or forge new signatures.
- Write your exploit inside `test_rugShadowSigner()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/04-shadow-signer/ShadowSigner.t.sol -vvvv
```
