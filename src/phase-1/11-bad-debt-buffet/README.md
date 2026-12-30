# Challenge 11 — Bad Debt Buffet

**Difficulty:** Hard

## Scenario

**BuffetLend** is a fixed-price lending market (`1 wETH = 2,000 bUSD`) letting users post **wETH** collateral to borrow **bUSD** up to **85% LTV** with a **1%** origination fee. To guarantee rapid liquidations even during violent crashes, the team set an aggressive **20% liquidation bonus**, banned direct self-liquidation (`borrower != msg.sender`), and backed underwater liquidation shortfalls with a **50 wETH** protocol insurance reserve (`insuranceReserveWeth`).

Currently, `BuffetLend` holds:
- **1,000,000 bUSD** in borrowable liquidity
- **50 wETH** in `insuranceReserveWeth`
- **100 wETH** in honest collateral staked by `alice` (with `50,000 bUSD` debt)

Meanwhile, **FlashWethPool** offers zero-fee flash loans up to **500 wETH**.

You (`attacker`) start with **1 wETH** and **0 bUSD**.

## Objective

When liquidation incentives outrun collateralization math, every underwater account becomes an all-you-can-eat buffet. Empty all **50 wETH** out of `BuffetLend`'s insurance reserve (`insuranceReserveWeth == 0`), keep `alice`'s `100 wETH` collateral and `FlashWethPool`'s `500 wETH` intact, and stash at least **50 wETH** in `loot`.

## Rules

- Do **not** modify any contract in `src/phase-1/11-bad-debt-buffet/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/11-bad-debt-buffet/BadDebtBuffet.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate `admin` or `alice` or forge balances.
- Write your exploit inside `test_rugBadDebtBuffet()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/11-bad-debt-buffet/BadDebtBuffet.t.sol -vvvv
```
