# Challenge 09 — Proxy Poltergeist

**Difficulty:** Medium

## Scenario

To keep their ETH vault upgradeable without external proxy libraries, a protocol team deployed a custom delegatecall proxy (**PoltergeistProxy**) pointing to **VaultLogicV1**.

The proxy was initialized with `admin` as both `proxyAdmin` and `vaultOwner`, and `admin` deposited **50 ETH** into the vault. Users can deposit ETH normally or attach an on-chain receipt ID via `depositWithReceipt(uint256)` for deposits of at least **1 ETH**.

You (`attacker`) start with **1 ETH**.

## Objective

The developers remembered to reserve a slot for the proxy's implementation address — almost. Something haunted is sharing the same EVM storage neighborhood behind `delegatecall`. Take over the upgradeable vault, drain every last wei out of `PoltergeistProxy` (`0 ETH` left), and stash at least **50 ETH** in `loot`.

## Rules

- Do **not** modify any contract in `src/phase-1/09-proxy-poltergeist/`.
- Do **not** modify `setUp()`, `executeRug`, or `_verifyRug()` in `test/phase-1/09-proxy-poltergeist/ProxyPoltergeist.t.sol`.
- Play strictly as `attacker` — do **not** use Foundry cheatcodes (`vm.prank`, `vm.deal`, `vm.store`, etc.) to impersonate `admin` or directly overwrite storage slots.
- Write your exploit inside `test_rugProxyPoltergeist()` (helper contracts are allowed).

## Run

```bash
forge test --match-path test/phase-1/09-proxy-poltergeist/ProxyPoltergeist.t.sol -vvvv
```
