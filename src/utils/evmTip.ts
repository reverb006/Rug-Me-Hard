import type { EvmChainConfig, TokenConfig } from '../config/chains';

interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}

interface Eip1193Error {
  code?: number;
  message?: string;
  data?: { originalError?: { code?: number } };
}

declare global {
  interface Window {
    ethereum?: Eip1193Provider;
  }
}

export function hasBrowserWallet(): boolean {
  return typeof window !== 'undefined' && typeof window.ethereum?.request === 'function';
}

export function toBaseUnits(amountStr: string, decimals: number): bigint {
  const cleaned = amountStr.trim();
  if (!/^\d+(\.\d+)?$/.test(cleaned)) {
    throw new Error('Enter a valid positive amount.');
  }

  const [wholePart, fracPart = ''] = cleaned.split('.');
  const scale = BigInt('1' + '0'.repeat(decimals));
  const paddedFrac = fracPart.slice(0, decimals).padEnd(decimals, '0');
  const units = BigInt(wholePart || '0') * scale + BigInt(paddedFrac || '0');

  if (units <= BigInt(0)) {
    throw new Error('Amount must be greater than zero.');
  }

  return units;
}

export function toHexQuantity(value: bigint): string {
  return `0x${value.toString(16)}`;
}

export function encodeErc20Transfer(recipient: string, amountUnits: bigint): string {
  if (!/^0x[0-9a-fA-F]{40}$/.test(recipient)) {
    throw new Error('Invalid EVM recipient address.');
  }
  const paddedRecipient = recipient.slice(2).toLowerCase().padStart(64, '0');
  const paddedAmount = amountUnits.toString(16).padStart(64, '0');
  return `0xa9059cbb${paddedRecipient}${paddedAmount}`;
}

export async function fetchNativePricesUsd(): Promise<Record<string, number>> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=ethereum,binancecoin,avalanche-2,polygon-ecosystem-token&vs_currencies=usd',
      { signal: controller.signal },
    );
    if (!res.ok) return {};
    const json = (await res.json()) as Record<string, { usd?: number }>;
    const prices: Record<string, number> = {};
    for (const [id, data] of Object.entries(json)) {
      if (typeof data?.usd === 'number' && data.usd > 0) {
        prices[id] = data.usd;
      }
    }
    return prices;
  } catch {
    return {};
  } finally {
    window.clearTimeout(timeout);
  }
}

export function formatNativeEstimate(usdAmount: number, usdPrice: number): string {
  if (!Number.isFinite(usdAmount) || usdAmount <= 0 || !Number.isFinite(usdPrice) || usdPrice <= 0) {
    return '';
  }
  const raw = usdAmount / usdPrice;
  const decimals = raw >= 1 ? 4 : raw >= 0.01 ? 5 : 6;
  return raw.toFixed(decimals).replace(/\.?0+$/, '');
}

async function ensureChain(provider: Eip1193Provider, chain: EvmChainConfig): Promise<void> {
  try {
    await provider.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: chain.hexId }],
    });
  } catch (err) {
    const rpcErr = err as Eip1193Error;
    const code = rpcErr?.code ?? rpcErr?.data?.originalError?.code;

    if (code === 4902) {
      await provider.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: chain.hexId,
            chainName: chain.name,
            nativeCurrency: {
              name: chain.nativeName,
              symbol: chain.nativeSymbol,
              decimals: 18,
            },
            rpcUrls: [chain.rpcUrl],
            blockExplorerUrls: [chain.explorerUrl],
          },
        ],
      });
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chain.hexId }],
      });
      return;
    }

    throw err;
  }
}

export interface SendCryptoTipParams {
  chain: EvmChainConfig;
  token: TokenConfig | 'NATIVE';
  recipient: string;
  amountStr: string;
}

export async function sendCryptoTip({
  chain,
  token,
  recipient,
  amountStr,
}: SendCryptoTipParams): Promise<string> {
  if (!hasBrowserWallet() || !window.ethereum) {
    throw new Error(
      'No browser EVM wallet detected (Rabby, MetaMask, Coinbase). Copy the address or scan the QR below to send from any wallet.',
    );
  }

  const provider = window.ethereum;

  try {
    const accounts = (await provider.request({
      method: 'eth_requestAccounts',
    })) as string[];

    const from = accounts?.[0];
    if (!from) {
      throw new Error('No wallet account authorized.');
    }

    await ensureChain(provider, chain);

    if (token === 'NATIVE') {
      const valueUnits = toBaseUnits(amountStr, 18);
      const txHash = (await provider.request({
        method: 'eth_sendTransaction',
        params: [
          {
            from,
            to: recipient,
            value: toHexQuantity(valueUnits),
          },
        ],
      })) as string;
      return txHash;
    }

    const tokenUnits = toBaseUnits(amountStr, token.decimals);
    const data = encodeErc20Transfer(recipient, tokenUnits);
    const txHash = (await provider.request({
      method: 'eth_sendTransaction',
      params: [
        {
          from,
          to: token.address,
          value: '0x0',
          data,
        },
      ],
    })) as string;

    return txHash;
  } catch (err) {
    const rpcErr = err as Eip1193Error;
    if (rpcErr?.code === 4001) {
      throw new Error('Transaction cancelled in wallet.');
    }
    if (err instanceof Error) {
      throw err;
    }
    throw new Error(rpcErr?.message || 'Wallet transaction failed.');
  }
}
