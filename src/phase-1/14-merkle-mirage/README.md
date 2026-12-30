# Challenge 14 — Merkle Mirage

**Difficulty:** Hard

## Scenario

**MirageDistributor** holds **100,000 MRG** for a community airdrop committed to an immutable 8-slot sparse Merkle root (`merkleRoot`). To guard against classic second-preimage attacks, the team double-hashed every leaf (`keccak256(bytes.concat(keccak256(abi.encode(index, account, amount))))`), used sorted pair hashing, tracked claims with a bitmap, and added a gas-saving `multiClaim()` batch verifier.

The four eligible allocations live in the left subtree (slots `0..3`), while the unused right subtree (slots `4..7`) is padded with `bytes32(0)`:

- Index `0`: `alice` — **30,000 MRG**
- Index `1`: `bob` — **30,000 MRG**
- Index `2`: `carol` — **20,000 MRG**
- Index `3`: `dave` — **20,000 MRG**

You (`attacker`) are **not on the airdrop list** and start with **0 MRG**.

## Objective

Double-hashing leaves stops naive second-preimage tricks — yet a ghost zero node hiding at depth 1 can still bend the multiproof verifier to your will. Forge a valid claim for an unlisted allocation, empty all **100,000 MRG** out of `MirageDistributor` (`0 MRG` left), and land every last token in `loot`.

## Rules

- Do **not** modify any contract in `src/phase-1/14-merkle-mirage/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/14-merkle-mirage/MerkleMirage.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate accounts or alter `merkleRoot`.
- Write your exploit inside `test_rugMerkleMirage()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/14-merkle-mirage/MerkleMirage.t.sol -vvvv
```
