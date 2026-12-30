# Challenge 17 — Bridge Burner

**Difficulty:** Insane

## Scenario

**NomadReplica** and **BridgeRouter** form an optimistic cross-chain token bridge connecting remote domain `1000` to local domain `1`. Cross-chain messages are packed into a compact binary envelope (`origin`, `sender`, `nonce`, `destination`, `recipient`, `body`), authenticated through updater-signed Merkle roots after a 30-minute optimistic confirmation window (`optimisticSeconds = 30 minutes`), and dispatched to `BridgeRouter.handle()`.

A legitimate bridge transfer of `10 bWETH` to `alice` has already been updated, proved, confirmed, and processed, moving `committedRoot` forward to a live non-zero root. Locked inside `BridgeRouter` right now are three canonical bridged asset reserves:

- **`50,000 bWETH`** (per-transfer cap: `25,000 bWETH`)
- **`100,000,000 bUSDC`** (per-transfer cap: `50,000,000 bUSDC`)
- **`2,000 bWBTC`** (per-transfer cap: `1,000 bWBTC`)

You (`attacker`) have no updater keys, no admin privileges, and start with **`0`** tokens.

## Objective

Even after months of legitimate Merkle root updates, a single ghost entry left behind during initialization can turn every unproved message in the universe into an "approved" withdrawal. Craft valid cross-chain envelopes, empty all **`50,000 bWETH`**, **`100,000,000 bUSDC`**, and **`2,000 bWBTC`** out of `BridgeRouter` (`0` left across all three reserves), and route every last token to `loot`.

## Rules

- Do **not** modify any contract in `src/phase-1/17-bridge-burner/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/17-bridge-burner/BridgeBurner.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, `vm.sign`, etc.) to impersonate accounts or forge updater signatures.
- Write your solution inside `test_rugBridgeBurner()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/17-bridge-burner/BridgeBurner.t.sol -vvvv
```
