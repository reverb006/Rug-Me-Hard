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
