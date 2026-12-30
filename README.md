# Rug Me Hard

[![Website](https://img.shields.io/badge/Website-Live-e2b96f.svg)](https://reverb006.github.io/Rug-Me-Hard/)
[![Foundry](https://img.shields.io/badge/Built%20with-Foundry-FFDB1C.svg)](https://book.getfoundry.sh/)
[![Challenges](https://img.shields.io/badge/Challenges-20%20%2F%2020%20Live-brightgreen.svg)](#challenges)
[![Category](https://img.shields.io/badge/Category-DeFi%20%2F%20Web3%20CTF-red.svg)](#what-youll-face)

> **Drain the vaults. Break the invariants. Rug the protocol before someone else does.**
>
> **Browse challenges & briefings on the live site → [reverb006.github.io/Rug-Me-Hard](https://reverb006.github.io/Rug-Me-Hard/)**

**Rug Me Hard** is a hands-on, progressive Web3 & DeFi security CTF built with [Foundry](https://book.getfoundry.sh/), inspired by legendary wargames like [Damn Vulnerable DeFi](https://www.damnvulnerabledefi.xyz/) and [Mr. Steal Yo Crypto](https://mrstealyocrypto.xyz/).

Whether you're sharpening your smart contract auditing skills, studying real-world DeFi post-mortems, or just love breaking Solidity protocols, **Rug Me Hard** takes you from foundational smart contract bugs all the way to complex, multi-step DeFi exploits modeled after real-world hacks.

---

## What You'll Face

Challenges scale progressively in difficulty — from **Easy** warmups to **Hard / Real-World** exploits — covering the full spectrum of Web3 security:

- **Reentrancy** — classic, cross-function, cross-contract, and read-only reentrancy
- **Flash Loans** — uncollateralized capital attacks and atomic exploit chaining
- **Oracle Manipulation** — spot price manipulation, stale feeds, and TWAP pitfalls
- **AMM & Liquidity Pool Exploits** — reserve skewing, fee-on-transfer, and LP accounting bugs
- **Vault & Lending Flaws** — first-depositor / inflation attacks, rounding errors, bad debt, and liquidation bugs
- **Access Control & Governance** — privilege escalation, flash-loan governance takeovers, and proxy/storage collisions
- **Signature & Replay Attacks** — malleability, missing nonces, and cross-chain/domain issues
- **Real-World Hack Scenarios** — custom challenges inspired by notorious DeFi exploits in the wild

---

## Challenges

### Phase I — Genesis Rugs (`01–20`) — Complete (`20 / 20`)

> **All 20 of 20 Phase I challenges are live!** Complete the full progressive track from **Easy** warmups (`01–05`) through **Medium** (`06–10`), **Hard** (`11–15`), and **Insane** post-mortem bosses (`16–20`), culminating in **The Grand Rug**.

| # | Challenge | Difficulty | Status |
| - | --------- | ---------- | ------ |
| 01 | [Tip Jar Drain](src/phase-1/01-tip-jar-drain/README.md) | Easy | Live |
| 02 | [First In, Last Out](src/phase-1/02-first-in-last-out/README.md) | Easy | Live |
| 03 | [Paper Hands AMM](src/phase-1/03-paper-hands-amm/README.md) | Easy | Live |
| 04 | [Shadow Signer](src/phase-1/04-shadow-signer/README.md) | Easy | Live |
| 05 | [Fee-On-Transfer Frenzy](src/phase-1/05-fee-on-transfer-frenzy/README.md) | Easy | Live |
| 06 | [Double Dipper](src/phase-1/06-double-dipper/README.md) | Medium | Live |
| 07 | [Ghost Liquidity](src/phase-1/07-ghost-liquidity/README.md) | Medium | Live |
| 08 | [Flash Coup](src/phase-1/08-flash-coup/README.md) | Medium | Live |
| 09 | [Proxy Poltergeist](src/phase-1/09-proxy-poltergeist/README.md) | Medium | Live |
| 10 | [Slippage Snatch](src/phase-1/10-slippage-snatch/README.md) | Medium | Live |
| 11 | [Bad Debt Buffet](src/phase-1/11-bad-debt-buffet/README.md) | Hard | Live |
| 12 | [Stale Feed Syndicate](src/phase-1/12-stale-feed-syndicate/README.md) | Hard | Live |
| 13 | [Callback Hijack](src/phase-1/13-callback-hijack/README.md) | Hard | Live |
| 14 | [Merkle Mirage](src/phase-1/14-merkle-mirage/README.md) | Hard | Live |
| 15 | [Sandwich Factory](src/phase-1/15-sandwich-factory/README.md) | Hard | Live |
| 16 | [Infinite Mint Machine](src/phase-1/16-infinite-mint-machine/README.md) | Insane | Live |
| 17 | [Bridge Burner](src/phase-1/17-bridge-burner/README.md) | Insane | Live |
| 18 | [Curveball Compiler](src/phase-1/18-curveball-compiler/README.md) | Insane | Live |
| 19 | [Stablecoin Death Spiral](src/phase-1/19-stablecoin-death-spiral/README.md) | Insane | Live |
| 20 | [The Grand Rug](src/phase-1/20-the-grand-rug/README.md) | Insane | Live |

### Phase II — Next-Gen Frontier (`21–40`) — Coming Soon

> Modern post-Cancun & next-gen EVM primitives — all 20 challenges are in active development and will drop together in one season release. See [`src/phase-2/README.md`](src/phase-2/README.md) for details.

---

## Getting Started

### Prerequisites

Make sure you have [Foundry](https://book.getfoundry.sh/getting-started/installation) installed:

```bash
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

### Setup

Clone the repository with submodules:

```bash
git clone --recursive https://github.com/reverb006/Rug-Me-Hard.git
cd Rug-Me-Hard
```

Run tests with Foundry:

```bash
forge test
```

### How to Play

1. Each challenge lives in its own phase folder under `src/phase-<P>/` with a corresponding test suite in `test/phase-<P>/`.
2. Read the challenge description and inspect the vulnerable contracts.
3. Write your exploit in the challenge's test file without modifying the target protocol contracts or assertion checks.
4. Run `forge test --match-path test/phase-<P>/<challenge>/<Challenge>.t.sol -vvvv` and make the test pass! (Or run an entire phase with `forge test --match-path "test/phase-1/*"`.)

---

## Disclaimer

All contracts and exploits in this repository are created strictly for **educational and security research purposes**. Never use these techniques against live protocols without explicit authorization.
