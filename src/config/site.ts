import type { PhaseInfo } from '../types/challenge';

export type SocialIconName = 'github' | 'repo' | 'x' | 'discord' | 'telegram' | 'globe';

export interface SocialLink {
  label: string;
  handle: string;
  href: string;
  icon: SocialIconName;
  accent?: string;
}

export const siteConfig = {
  name: 'RUG ME HARD',
  tagline: 'Drain the vaults. Break the invariants. Rug the protocol before someone else does.',
  repoOwner: 'reverb006',
  repoName: 'Rug-Me-Hard',
  repoUrl: 'https://github.com/reverb006/Rug-Me-Hard',
  cloneUrl: 'https://github.com/reverb006/Rug-Me-Hard.git',
  branch: 'main',

  // Seasonal effects: 'auto' enables winter snowfall every December automatically,
  // or force 'winter' / 'off' manually anytime.
  seasonal: 'auto' as 'auto' | 'winter' | 'off',

  // Progressive multi-phase wargame seasons (20 challenges per Phase)
  phases: [
    {
      id: 1,
      roman: 'I',
      codename: 'Genesis Rugs',
      rangeStart: 1,
      rangeEnd: 20,
      rangeLabel: '01–20',
      tagline: 'Core EVM & Classic DeFi Post-Mortem Canon',
      description:
        'The essential smart contract auditing canon — from reentrancy, vaults, oracles, and signatures to proxies, governance, CLMMs, Merkle proofs, and distilled replicas of history’s biggest DeFi mega-hacks.',
      focusTags: [
        'Reentrancy & Callbacks',
        'ERC-4626 & Rounding',
        'Oracles & TWAPs',
        'CLMMs & Governance',
        'Mega-Hack Post-Mortems',
      ],
    },
    {
      id: 2,
      roman: 'II',
      codename: 'Next-Gen Frontier',
      rangeStart: 21,
      rangeEnd: 40,
      rangeLabel: '21–40',
      tagline: 'Modern EVM Primitives & Low-Level Architecture',
      description:
        'Next-generation EVM attack surfaces beyond classic DeFi — Uniswap V4 hooks, EIP-1153 transient storage traps, ERC-4337 Account Abstraction paymasters, restaking queues, intent solvers, Permit2, Diamonds, and raw Yul assembly footguns.',
      focusTags: [
        'Uniswap V4 Hooks',
        'EIP-1153 Transient Storage',
        'ERC-4337 Paymasters',
        'Restaking & Intents',
        'Diamonds & Yul Traps',
      ],
    },
    {
      id: 3,
      roman: 'III',
      codename: 'Dark Forest',
      rangeStart: 41,
      rangeEnd: 60,
      rangeLabel: '41–60',
      tagline: 'Cross-Chain Bridges, Perps & Adversarial MEV',
      description:
        'Adversarial execution and market microstructure — omnichain message bridges, L1↔L2 rollup forced inclusion, perpetual DEX funding & ADL exploits, JIT liquidity wars, and block-builder edge cases.',
      focusTags: [
        'Omnichain Bridges',
        'L1↔L2 Rollups',
        'Perp Funding & ADL',
        'Adversarial MEV / JIT',
        'Sequencer Edge Cases',
      ],
    },
    {
      id: 4,
      roman: 'IV',
      codename: 'Zero-Knowledge Abyss',
      rangeStart: 61,
      rangeEnd: 80,
      rangeLabel: '61–80',
      tagline: 'Applied Cryptography, ZK Verifiers & Rollup Internals',
      description:
        'Deep cryptographic protocol security — Groth16 & PLONK verifier edge cases, under-constrained public inputs, nullifier replay, Fiat-Shamir transcript bugs, BLS signature aggregation, and fraud-proof state roots.',
      focusTags: [
        'Groth16 / PLONK Verifiers',
        'Nullifier Replay',
        'Fiat-Shamir Flaws',
        'BLS Rogue Keys',
        'Fraud-Proof Internals',
      ],
    },
    {
      id: 5,
      roman: 'V',
      codename: 'Endgame Protocol',
      rangeStart: 81,
      rangeEnd: 100,
      rangeLabel: '81–100',
      tagline: 'Full-Scale Interconnected Ecosystem Wars',
      description:
        'Sprawling multi-protocol arenas fusing DeFi, hooks, bridges, governance, account abstraction, and zero-knowledge proofs — where zero standalone vulnerabilities exist and only full-stack exploit chains succeed.',
      focusTags: [
        'Multi-Protocol Chains',
        'Cross-Domain Exploits',
        'Full-Stack Boss Arenas',
        'Zero Standalone Bugs',
        'Ultimate Wargame',
      ],
    },
  ] satisfies readonly PhaseInfo[],

  // Peer-to-peer EVM crypto support (Buy Me a Coffee modal) — no wallet connect needed.
  support: {
    address: '0x03EE2caf3CF1FD6A9Ca5826d85Bc8d83e1287D23',
    walletLabel: 'EVM Wallet (Rabby)',
    supportedChains: [
      'Ethereum',
      'Base',
      'Arbitrum',
      'Optimism',
      'Polygon',
      'BNB Chain',
      'Avalanche',
      'zkSync Era',
      'Linea',
      'Scroll',
      'Blast',
      'Gnosis',
      'Mantle',
      '+ All EVM Chains',
    ] as const,
  },

  // Edit your creator profile & socials here — the website updates automatically on build.
  creator: {
    handle: 'reverb006',
    displayName: 'reverb006',
    role: 'Web3 Security Researcher & CTF Architect',
    bio: 'Building realistic, post-mortem-inspired Solidity & DeFi security wargames to forge sharper smart contract auditors and whitehat hackers.',
  },

  socials: [
    {
      label: 'GitHub',
      handle: '@reverb006',
      href: 'https://github.com/reverb006',
      icon: 'github',
    },
    {
      label: 'CTF Repository',
      handle: 'reverb006/Rug-Me-Hard',
      href: 'https://github.com/reverb006/Rug-Me-Hard',
      icon: 'repo',
    },
    {
      // Update with your real X/Twitter handle anytime
      label: 'X / Twitter',
      handle: '@reverb006',
      href: 'https://x.com/reverb006',
      icon: 'x',
    },
    {
      // Update with your Discord invite or profile link
      label: 'Discord',
      handle: 'Community',
      href: 'https://github.com/reverb006/Rug-Me-Hard/discussions',
      icon: 'discord',
    },
    {
      // Update with your Telegram handle or channel link
      label: 'Telegram',
      handle: 'Security Chat',
      href: 'https://github.com/reverb006',
      icon: 'telegram',
    },
  ] satisfies SocialLink[],
} as const;

export function getGithubFileUrl(relativePath: string): string {
  return `${siteConfig.repoUrl}/blob/${siteConfig.branch}/${relativePath}`;
}

export function getGithubTreeUrl(relativePath: string): string {
  return `${siteConfig.repoUrl}/tree/${siteConfig.branch}/${relativePath}`;
}
