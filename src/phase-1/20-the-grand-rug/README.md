# Challenge 20 — The Grand Rug

**Difficulty:** Insane

## Scenario

Welcome to the **Phase I Final Boss**. **Grand Protocol** is a full mini-DeFi ecosystem spanning an AMM, a collateralized lending market, a governance staking vault, an on-chain DAO governor, an EIP-1967 upgradeable treasury proxy, and a zero-fee flash loan facility:

- **GrandPool (`gGOV` / `gUSDC`):** `250,000 gGOV` and `2,500,000 gUSDC` (`spot = $10.00 / gGOV`, `0.3%` swap fee).
- **GrandLend:** Holds **`2,000,000 gUSDC`** borrowable at `75%` LTV against `gGOV` collateral valued by `GrandPool`.
- **GrandVault:** Holds **`460,000 gGOV`** staked by DAO members (`alice = 260,000`, `bob = 200,000`) plus a **`60 ETH`** loyalty reward pool (`MIN_STAKE = 10,000 gGOV`).
- **GrandGovernance:** Controls `GrandProxy` (`QUORUM = 500,000 gGOV` out of `1,000,000` total supply — with `290,000 gGOV` held offline in DAO cold storage).
- **GrandProxy (`TreasuryV1`):** Holds **`500 ETH`** and **`1,000,000 gUSDC`**, enforcing daily caps of `100 ETH` and `200,000 gUSDC` even on governance withdrawals.
- **GrandFlashLender:** Offers zero-fee flash loans up to **`3,000,000 gUSDC`**.

You (`attacker`) start with **`0 ETH`**, **`0 gUSDC`**, and **`0 gGOV`**.

## Objective

No single vulnerability can empty Grand Protocol on its own — every contract guards the exact liquidity, voting power, or upgrade authority needed to break the next. Chain every flaw across the ecosystem in a single atomic raid to drain:

- `GrandLend` to **`0 gUSDC`**
- `GrandVault` to **`0 gGOV`**
- `GrandProxy` (`GrandTreasury`) to **`0 ETH`** and **`0 gUSDC`**

Deliver at least **`500 ETH`** and **`3,000,000 gUSDC`** into `loot`, and return all **`3,000,000 gUSDC`** to `GrandFlashLender`.

## Rules

- Do **not** modify any contract in `src/phase-1/20-the-grand-rug/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/20-the-grand-rug/TheGrandRug.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.warp`, `vm.store`, etc.) to impersonate accounts, skip timelocks/windows, or forge balances.
- Write your solution inside `test_rugTheGrandRug()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/20-the-grand-rug/TheGrandRug.t.sol -vvvv
```
