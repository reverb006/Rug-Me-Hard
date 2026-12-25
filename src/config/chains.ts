export interface TokenConfig {
  symbol: 'USDC' | 'USDT';
  address: string;
  decimals: number;
}

export interface EvmChainConfig {
  id: number;
  hexId: string;
  name: string;
  shortName: string;
  nativeSymbol: string;
  nativeName: string;
  coingeckoId: string;
  rpcUrl: string;
  explorerUrl: string;
  explorerName: string;
  tokens: TokenConfig[];
}

export const SUPPORTED_EVM_CHAINS: EvmChainConfig[] = [
  {
    id: 8453,
    hexId: '0x2105',
    name: 'Base',
    shortName: 'Base',
    nativeSymbol: 'ETH',
    nativeName: 'Ether',
    coingeckoId: 'ethereum',
    rpcUrl: 'https://mainnet.base.org',
    explorerUrl: 'https://basescan.org',
    explorerName: 'BaseScan',
    tokens: [
      {
        symbol: 'USDC',
        address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
        decimals: 6,
      },
    ],
  },
  {
    id: 1,
    hexId: '0x1',
    name: 'Ethereum',
    shortName: 'Ethereum',
    nativeSymbol: 'ETH',
    nativeName: 'Ether',
    coingeckoId: 'ethereum',
    rpcUrl: 'https://eth.llamarpc.com',
    explorerUrl: 'https://etherscan.io',
    explorerName: 'Etherscan',
    tokens: [
      {
        symbol: 'USDC',
        address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
        decimals: 6,
      },
      {
        symbol: 'USDT',
        address: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
        decimals: 6,
      },
    ],
  },
  {
    id: 42161,
    hexId: '0xa4b1',
    name: 'Arbitrum One',
    shortName: 'Arbitrum',
    nativeSymbol: 'ETH',
    nativeName: 'Ether',
    coingeckoId: 'ethereum',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    explorerUrl: 'https://arbiscan.io',
    explorerName: 'Arbiscan',
    tokens: [
      {
        symbol: 'USDC',
        address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
        decimals: 6,
      },
      {
        symbol: 'USDT',
        address: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
        decimals: 6,
      },
    ],
  },
  {
    id: 10,
    hexId: '0xa',
    name: 'OP Mainnet',
    shortName: 'Optimism',
    nativeSymbol: 'ETH',
    nativeName: 'Ether',
    coingeckoId: 'ethereum',
    rpcUrl: 'https://mainnet.optimism.io',
    explorerUrl: 'https://optimistic.etherscan.io',
    explorerName: 'OP Etherscan',
    tokens: [
      {
        symbol: 'USDC',
        address: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85',
        decimals: 6,
      },
      {
        symbol: 'USDT',
        address: '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58',
        decimals: 6,
      },
    ],
  },
  {
    id: 137,
    hexId: '0x89',
    name: 'Polygon PoS',
    shortName: 'Polygon',
    nativeSymbol: 'POL',
    nativeName: 'POL',
    coingeckoId: 'polygon-ecosystem-token',
    rpcUrl: 'https://polygon-rpc.com',
    explorerUrl: 'https://polygonscan.com',
    explorerName: 'PolygonScan',
    tokens: [
      {
        symbol: 'USDC',
        address: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
        decimals: 6,
      },
      {
        symbol: 'USDT',
        address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
        decimals: 6,
      },
    ],
  },
  {
    id: 56,
    hexId: '0x38',
    name: 'BNB Smart Chain',
    shortName: 'BNB Chain',
    nativeSymbol: 'BNB',
    nativeName: 'BNB',
    coingeckoId: 'binancecoin',
    rpcUrl: 'https://bsc-dataseed.binance.org',
    explorerUrl: 'https://bscscan.com',
    explorerName: 'BscScan',
    tokens: [
      {
        symbol: 'USDT',
        address: '0x55d398326f99059fF775485246999027B3197955',
        decimals: 18,
      },
      {
        symbol: 'USDC',
        address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
        decimals: 18,
      },
    ],
  },
  {
    id: 43114,
    hexId: '0xa86a',
    name: 'Avalanche C-Chain',
    shortName: 'Avalanche',
    nativeSymbol: 'AVAX',
    nativeName: 'Avalanche',
    coingeckoId: 'avalanche-2',
    rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
    explorerUrl: 'https://snowtrace.io',
    explorerName: 'Snowtrace',
    tokens: [
      {
        symbol: 'USDC',
        address: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E',
        decimals: 6,
      },
      {
        symbol: 'USDT',
        address: '0x9702230A8Ea53601f5cd2dc00fdbc13d4d4a8d30',
        decimals: 6,
      },
    ],
  },
];

export const EXTRA_EVM_CHAINS: string[] = [
  'zkSync Era',
  'Linea',
  'Scroll',
  'Blast',
  'Gnosis',
  'Mantle',
  'Sonic',
  'Unichain',
  'Berachain',
  '+ All EVM Chains',
];
