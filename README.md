# Rug Me Hard

[![Foundry](https://img.shields.io/badge/Built%20with-Foundry-FFDB1C.svg)](https://book.getfoundry.sh/)
[![Status](https://img.shields.io/badge/Challenges-Coming%20Soon-orange.svg)](#challenges)
[![Category](https://img.shields.io/badge/Category-DeFi%20%2F%20Web3%20CTF-red.svg)](#what-youll-face)

> **Drain the vaults. Break the invariants. Rug the protocol before someone else does.**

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

> **Coming Soon!**
>
> Challenges are actively being built and will drop one by one. Star and watch this repo to stay updated as each level goes live.

| # | Challenge | Difficulty | Category | Status |
| - | --------- | ---------- | -------- | ------ |
| 01 | *TBA* | Easy | *TBA* | Coming Soon |
| 02 | *TBA* | Easy | *TBA* | Coming Soon |
| 03 | *TBA* | Medium | *TBA* | Coming Soon |
| 04 | *TBA* | Hard | *TBA* | Coming Soon |
| ... | *More on the way* | Progressive | Real-World & DeFi | Coming Soon |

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

1. Each challenge lives in its own folder under `src/` with a corresponding test suite in `test/`.
2. Read the challenge description and inspect the vulnerable contracts.
3. Write your exploit in the challenge's test file without modifying the target protocol contracts or assertion checks.
4. Run `forge test --match-path test/<challenge>/<Challenge>.t.sol -vvvv` and make the test pass!

---

## Disclaimer

All contracts and exploits in this repository are created strictly for **educational and security research purposes**. Never use these techniques against live protocols without explicit authorization.
