# Challenge 13 — Callback Hijack

**Difficulty:** Hard

## Scenario

Two busy DeFi traders just finished swapping through the **Hijack Aggregator Suite** (`SwapRouter` + `ZapAggregator`) and — like most users clicking "Approve Unlimited" — left active infinite ERC-20 approvals behind:

- `alice` holds **100 rWETH** (`18` decimals) with an unlimited approval granted to **SwapRouter**.
- `bob` holds **200,000 rUSDC** (`6` decimals) with an unlimited approval granted to **ZapAggregator**.
- **LegitSwapPool** holds **25 rWETH** and **50,000 rUSDC** in honest trading liquidity.

You (`attacker`) start with **0 rWETH**, **0 rUSDC**, and **0 ETH**.

## Objective

Infinite approvals turn DEX routers into loaded vaults the moment a callback or external call trusts user-controlled inputs. Starting from literally zero capital, sweep **all 100 rWETH** from `alice` and **all 200,000 rUSDC** from `bob` straight into `loot` while leaving `LegitSwapPool`'s liquidity untouched.

## Rules

- Do **not** modify any contract in `src/phase-1/13-callback-hijack/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/13-callback-hijack/CallbackHijack.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate `alice`, `bob`, or `admin` or forge balances.
- Write your exploit inside `test_rugCallbackHijack()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/13-callback-hijack/CallbackHijack.t.sol -vvvv
```
