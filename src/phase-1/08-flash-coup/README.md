# Challenge 08 — Flash Coup

**Difficulty:** Medium

## Scenario

**CoupDAO** manages a **100 ETH** treasury (**CoupTreasury**) controlled exclusively by **CoupGovernor**, using **Coup Governance (`COUP`)** tokens (`1,000,000 COUP` total supply):

- **GovFlashPool** holds **600,000 COUP** (`60%` of supply) available for zero-fee ERC-20 flash loans.
- Long-term DAO delegates (`alice` and `bob`) hold **200,000 COUP** and **199,000 COUP**.
- You (`attacker`) start with just **1,000 COUP** (`0.1%` — not even enough to create a proposal) and **0 ETH**.

Standard proposals require `10,000 COUP` to propose, `30%` quorum (`300,000 COUP`), and a 3-day voting + timelock delay. For urgent protocol fixes, the DAO also added an `emergencyExecute()` fast-track that skips the delay whenever a proposal reaches a **55% supermajority**.

## Objective

Democracy moves slowly — unless you can rent a landslide before the block even closes. Overthrow `CoupGovernor`, empty all **100 ETH** out of `CoupTreasury` (`0 ETH` left) into `loot`, and return every last `COUP` back to `GovFlashPool`.

## Rules

- Do **not** modify any contract in `src/phase-1/08-flash-coup/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/08-flash-coup/FlashCoup.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.warp`, `vm.roll`, `vm.store`, etc.) to impersonate accounts, fast-forward time, or forge balances.
- Write your exploit inside `test_rugFlashCoup()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/08-flash-coup/FlashCoup.t.sol -vvvv
```
