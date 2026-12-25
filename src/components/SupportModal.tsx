import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  ExternalLink,
  Loader2,
  QrCode,
  Wallet,
  X,
} from 'lucide-react';
import QRCode from 'qrcode';
import {
  EXTRA_EVM_CHAINS,
  SUPPORTED_EVM_CHAINS,
  type EvmChainConfig,
  type TokenConfig,
} from '../config/chains';
import { siteConfig } from '../config/site';
import {
  fetchNativePricesUsd,
  formatNativeEstimate,
  sendCryptoTip,
} from '../utils/evmTip';

interface SupportModalProps {
  open: boolean;
  onClose: () => void;
}

type AssetChoice = 'USDC' | 'USDT' | 'NATIVE';

export function SupportModal({ open, onClose }: SupportModalProps) {
  const [selectedPreset, setSelectedPreset] = useState<number | null>(5);
  const [customUsd, setCustomUsd] = useState('');
  const [chainId, setChainId] = useState<number>(SUPPORTED_EVM_CHAINS[0].id);
  const [assetChoice, setAssetChoice] = useState<AssetChoice>('USDC');
  const [manualNativeAmount, setManualNativeAmount] = useState('');

  const [pricesUsd, setPricesUsd] = useState<Record<string, number>>({});
  const [pricesLoaded, setPricesLoaded] = useState(false);

  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const [sending, setSending] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeChain: EvmChainConfig = useMemo(
    () => SUPPORTED_EVM_CHAINS.find((c) => c.id === chainId) ?? SUPPORTED_EVM_CHAINS[0],
    [chainId],
  );

  // Keep asset valid when switching chains (e.g., Base has USDC + ETH, no native USDT)
  const resolvedAsset: AssetChoice = useMemo(() => {
    if (assetChoice === 'NATIVE') return 'NATIVE';
    const hasToken = activeChain.tokens.some((t) => t.symbol === assetChoice);
    if (hasToken) return assetChoice;
    return activeChain.tokens[0]?.symbol ?? 'NATIVE';
  }, [activeChain, assetChoice]);

  const activeToken: TokenConfig | 'NATIVE' = useMemo(() => {
    if (resolvedAsset === 'NATIVE') return 'NATIVE';
    return activeChain.tokens.find((t) => t.symbol === resolvedAsset) ?? 'NATIVE';
  }, [activeChain, resolvedAsset]);

  const effectiveUsd = useMemo(() => {
    if (selectedPreset !== null) return selectedPreset;
    const parsed = Number.parseFloat(customUsd);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [selectedPreset, customUsd]);

  const nativePrice = pricesUsd[activeChain.coingeckoId];
  const autoNativeAmount = useMemo(() => {
    if (!nativePrice || effectiveUsd <= 0) return '';
    return formatNativeEstimate(effectiveUsd, nativePrice);
  }, [effectiveUsd, nativePrice]);

  const finalSendAmount = useMemo(() => {
    if (activeToken === 'NATIVE') {
      return autoNativeAmount || manualNativeAmount.trim();
    }
    if (selectedPreset !== null) return String(selectedPreset);
    return customUsd.trim();
  }, [activeToken, autoNativeAmount, manualNativeAmount, selectedPreset, customUsd]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || pricesLoaded) return;
    let active = true;
    fetchNativePricesUsd().then((prices) => {
      if (!active) return;
      setPricesUsd(prices);
      setPricesLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [open, pricesLoaded]);

  useEffect(() => {
    if (!showQr || qrDataUrl) return;
    let active = true;
    QRCode.toDataURL(siteConfig.support.address, {
      width: 220,
      margin: 2,
      color: {
        dark: '#09090b',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        // Ignore QR generation errors
      });
    return () => {
      active = false;
    };
  }, [showQr, qrDataUrl]);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.support.address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleSelectChain = (nextChainId: number) => {
    setChainId(nextChainId);
    setErrorMsg(null);
    setTxHash(null);
  };

  const handleSend = async () => {
    setErrorMsg(null);
    setTxHash(null);

    if (!finalSendAmount || Number.parseFloat(finalSendAmount) <= 0) {
      setErrorMsg('Select a preset or enter a valid custom amount.');
      return;
    }

    setSending(true);
    try {
      const hash = await sendCryptoTip({
        chain: activeChain,
        token: activeToken,
        recipient: siteConfig.support.address,
        amountStr: finalSendAmount,
      });
      setTxHash(hash);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send transaction.');
    } finally {
      setSending(false);
    }
  };

  const assetLabel = activeToken === 'NATIVE' ? activeChain.nativeSymbol : activeToken.symbol;
  const sendButtonLabel = (() => {
    if (sending) return 'Confirm in wallet...';
    if (!finalSendAmount || Number.parseFloat(finalSendAmount) <= 0) {
      return `Send ${assetLabel} on ${activeChain.shortName}`;
    }
    if (activeToken === 'NATIVE') {
      const usdSuffix = effectiveUsd > 0 && nativePrice ? ` ($${effectiveUsd})` : '';
      return `Send ${finalSendAmount} ${assetLabel}${usdSuffix} on ${activeChain.shortName}`;
    }
    return `Send $${finalSendAmount} ${assetLabel} on ${activeChain.shortName}`;
  })();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="support-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-md sm:p-6 dark:bg-black/82"
        >
          <motion.div
            key="support-modal-card"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-strong relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-[0_32px_90px_rgba(9,9,11,0.28)] dark:shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
          >
            {/* Top platinum-champagne hairline */}
            <div className="h-[2px] w-full bg-gradient-to-r from-zinc-500/60 via-[#e2b96f] to-zinc-300/60" />

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-black/[0.07] px-6 py-5 sm:px-8 dark:border-white/[0.07]">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#9a6b24] uppercase dark:text-[#e2b96f]">
                  <Coffee className="h-3.5 w-3.5" />
                  <span>Buy Me a Coffee</span>
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
                  Support Rug Me Hard
                </h2>
                <p className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  100% peer-to-peer · Zero platform fees · Direct to creator&apos;s EVM wallet
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close support modal"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-black/[0.03] text-zinc-500 transition-colors hover:border-black/25 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:border-white/25 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-8 sm:py-6">
              {/* Step 1: Amount */}
              <div>
                <label className="mb-2 block font-mono text-[11px] font-semibold tracking-widest text-zinc-500 uppercase">
                  1. Choose Amount (USD)
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {siteConfig.support.presetUsdAmounts.map((usd) => {
                    const active = selectedPreset === usd;
                    return (
                      <button
                        key={usd}
                        type="button"
                        onClick={() => {
                          setSelectedPreset(usd);
                          setCustomUsd('');
                          setErrorMsg(null);
                          setTxHash(null);
                        }}
                        className={`rounded-lg border py-2 font-mono text-xs font-semibold transition-all sm:text-sm ${
                          active
                            ? 'border-[#a6772e] bg-[#e2b96f]/20 text-[#8a5d1c] dark:border-[#e2b96f] dark:bg-[#e2b96f]/15 dark:text-[#e2b96f]'
                            : 'border-black/[0.08] bg-black/[0.025] text-zinc-700 hover:border-black/20 hover:text-zinc-950 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white'
                        }`}
                      >
                        ${usd}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-black/[0.09] bg-black/[0.02] px-3 py-2 focus-within:border-[#a6772e] dark:border-white/[0.09] dark:bg-white/[0.025] dark:focus-within:border-[#e2b96f]">
                  <span className="font-mono text-xs font-semibold text-zinc-500">$</span>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    inputMode="decimal"
                    value={customUsd}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomUsd(val);
                      setSelectedPreset(val.trim() ? null : 5);
                      setErrorMsg(null);
                      setTxHash(null);
                    }}
                    placeholder="Custom USD amount (e.g. 25)"
                    className="w-full bg-transparent font-mono text-xs text-zinc-900 outline-none placeholder:text-zinc-400 sm:text-sm dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                  <span className="font-mono text-[11px] text-zinc-400">USD</span>
                </div>
              </div>

              {/* Step 2: Chain & Asset */}
              <div className="space-y-3">
                <div>
                  <label className="mb-2 block font-mono text-[11px] font-semibold tracking-widest text-zinc-500 uppercase">
                    2. Select Network &amp; Token
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {SUPPORTED_EVM_CHAINS.map((chain) => {
                      const active = chain.id === activeChain.id;
                      return (
                        <button
                          key={chain.id}
                          type="button"
                          onClick={() => handleSelectChain(chain.id)}
                          className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium transition-all ${
                            active
                              ? 'border-zinc-900 bg-zinc-900 text-white dark:border-[#e2b96f]/60 dark:bg-[#e2b96f]/15 dark:text-[#e2b96f]'
                              : 'border-black/[0.08] bg-black/[0.025] text-zinc-600 hover:border-black/20 hover:text-zinc-950 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-zinc-200'
                          }`}
                        >
                          {chain.shortName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Token pills for selected chain */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1 rounded-lg border border-black/[0.08] bg-black/[0.025] p-1 font-mono text-xs dark:border-white/[0.08] dark:bg-white/[0.03]">
                    {activeChain.tokens.map((tok) => {
                      const active = resolvedAsset === tok.symbol;
                      return (
                        <button
                          key={tok.symbol}
                          type="button"
                          onClick={() => {
                            setAssetChoice(tok.symbol);
                            setErrorMsg(null);
                            setTxHash(null);
                          }}
                          className={`rounded-md px-3 py-1 font-semibold transition-all ${
                            active
                              ? 'bg-zinc-900 text-white dark:bg-white/[0.14] dark:text-zinc-50'
                              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                          }`}
                        >
                          {tok.symbol}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        setAssetChoice('NATIVE');
                        setErrorMsg(null);
                        setTxHash(null);
                      }}
                      className={`rounded-md px-3 py-1 font-semibold transition-all ${
                        resolvedAsset === 'NATIVE'
                          ? 'bg-zinc-900 text-white dark:bg-white/[0.14] dark:text-zinc-50'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                      }`}
                    >
                      {activeChain.nativeSymbol}
                    </button>
                  </div>

                  {activeToken === 'NATIVE' && (
                    <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      {nativePrice && autoNativeAmount
                        ? `≈ ${autoNativeAmount} ${activeChain.nativeSymbol} (@ $${nativePrice.toLocaleString()})`
                        : pricesLoaded
                          ? `Enter ${activeChain.nativeSymbol} amount below`
                          : 'Fetching live price...'}
                    </span>
                  )}
                </div>

                {/* Fallback manual native input if CoinGecko price isn't available */}
                {activeToken === 'NATIVE' && pricesLoaded && !nativePrice && (
                  <div className="flex items-center gap-2 rounded-lg border border-black/[0.09] bg-black/[0.02] px-3 py-2 focus-within:border-[#a6772e] dark:border-white/[0.09] dark:bg-white/[0.025] dark:focus-within:border-[#e2b96f]">
                    <input
                      type="number"
                      min="0.000001"
                      step="any"
                      inputMode="decimal"
                      value={manualNativeAmount}
                      onChange={(e) => setManualNativeAmount(e.target.value)}
                      placeholder={`Amount in ${activeChain.nativeSymbol} (e.g. 0.002)`}
                      className="w-full bg-transparent font-mono text-xs text-zinc-900 outline-none placeholder:text-zinc-400 sm:text-sm dark:text-zinc-100"
                    />
                    <span className="font-mono text-[11px] font-semibold text-zinc-500">
                      {activeChain.nativeSymbol}
                    </span>
                  </div>
                )}
              </div>

              {/* Primary 1-click Wallet Gateway Button */}
              <div className="space-y-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  disabled={sending}
                  onClick={handleSend}
                  className="shimmer-effect flex w-full items-center justify-center gap-2 rounded-xl border border-[#a6772e]/50 bg-[#e2b96f]/22 px-4 py-3 font-mono text-xs font-semibold text-[#7c5215] transition-all hover:border-[#a6772e]/80 hover:bg-[#e2b96f]/32 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm dark:border-[#e2b96f]/45 dark:bg-[#e2b96f]/16 dark:text-[#e2b96f] dark:hover:border-[#e2b96f]/75 dark:hover:bg-[#e2b96f]/24"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Wallet className="h-4 w-4" />
                  )}
                  <span>{sendButtonLabel}</span>
                </motion.button>

                {errorMsg && (
                  <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 font-mono text-xs text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {txHash && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 font-mono text-xs text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Thank you for fueling Rug Me Hard!</span>
                    </div>
                    <a
                      href={`${activeChain.explorerUrl}/tx/${txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
                    >
                      <span>View on {activeChain.explorerName}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>

              {/* Direct Wallet Address & Offline QR */}
              <div className="rounded-xl border border-black/[0.08] bg-black/[0.02] p-4 dark:border-white/[0.08] dark:bg-white/[0.025]">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-widest text-zinc-500 uppercase">
                    Or Send Directly ({siteConfig.support.walletLabel})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowQr((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                        showQr
                          ? 'border-[#a6772e]/50 bg-[#e2b96f]/15 text-[#8a5d1c] dark:border-[#e2b96f]/45 dark:text-[#e2b96f]'
                          : 'border-black/10 bg-black/[0.03] text-zinc-600 hover:border-black/25 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white'
                      }`}
                    >
                      <QrCode className="h-3 w-3" />
                      <span>{showQr ? 'Hide QR' : 'QR'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                        copied
                          ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/45 dark:text-emerald-300'
                          : 'border-black/10 bg-black/[0.03] text-zinc-600 hover:border-black/25 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white'
                      }`}
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <code className="block break-all rounded-lg border border-black/[0.06] bg-black/[0.03] px-3 py-2 font-mono text-xs text-zinc-800 select-all dark:border-white/[0.06] dark:bg-[#09090b] dark:text-zinc-200">
                  {siteConfig.support.address}
                </code>

                <AnimatePresence initial={false}>
                  {showQr && qrDataUrl && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 flex flex-col items-center justify-center rounded-lg border border-black/[0.06] bg-white p-3 dark:border-white/10">
                        <img
                          src={qrDataUrl}
                          alt="EVM donation wallet QR code"
                          className="h-40 w-40 rounded"
                        />
                        <span className="mt-1.5 font-mono text-[10px] text-zinc-500">
                          Scan with Rabby Mobile, MetaMask, Rainbow, or any EVM wallet
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* All Supported EVM Chains */}
              <div>
                <div className="mb-2 font-mono text-[11px] font-semibold tracking-widest text-zinc-500 uppercase">
                  All Supported EVM Chains (Same 0x Address)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[...SUPPORTED_EVM_CHAINS.map((c) => c.shortName), ...EXTRA_EVM_CHAINS].map(
                    (chainName) => (
                      <span
                        key={chainName}
                        className="rounded-md border border-black/[0.07] bg-black/[0.025] px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-zinc-400"
                      >
                        {chainName}
                      </span>
                    ),
                  )}
                </div>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Supports ETH, USDC, USDT &amp; ERC-20s on any EVM chain supported by Rabby. Do not
                  send non-EVM native assets (BTC, SOL, TON, TRX).
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
