import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Coffee, Copy, ExternalLink, Heart, QrCode, X } from 'lucide-react';
import QRCode from 'qrcode';
import { siteConfig } from '../config/site';

interface SupportModalProps {
  open: boolean;
  onClose: () => void;
}

export function SupportModal({ open, onClose }: SupportModalProps) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');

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
      // Ignore clipboard permission errors
    }
  };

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
            className="glass-panel-strong relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl shadow-[0_32px_90px_rgba(9,9,11,0.28)] dark:shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
          >
            {/* Top platinum-champagne hairline */}
            <div className="h-[2px] w-full bg-gradient-to-r from-zinc-500/60 via-[#e2b96f] to-zinc-300/60" />

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-black/[0.07] px-6 py-5 sm:px-7 dark:border-white/[0.07]">
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#b8893e]/35 bg-[#e2b96f]/15 text-[#9a6b24] dark:border-[#e2b96f]/30 dark:bg-[#e2b96f]/12 dark:text-[#e2b96f]">
                  <Coffee className="h-5 w-5" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#9a6b24] uppercase dark:text-[#e2b96f]">
                    <span>Buy Me a Coffee</span>
                  </div>
                  <h2 className="mt-0.5 font-display text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-50">
                    Support Rug Me Hard
                  </h2>
                </div>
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
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-7 sm:py-6">
              {/* Warm Thank-You Note */}
              <div className="space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                <p>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Rug Me Hard
                  </span>{' '}
                  is 100% free, open-source, and built for everyone sharpening their Solidity
                  auditing and DeFi security skills.
                </p>
                <p>
                  If a challenge taught you a new exploit pattern or gave you a fun late-night hack
                  session, buying me a coffee truly means a lot — it helps keep new tiers,
                  real-world scenarios, and updates rolling. Even dropping a star on GitHub is huge.{' '}
                  <span className="inline-flex items-center gap-1 font-medium text-zinc-900 dark:text-zinc-100">
                    Thank you for playing
                    <Heart className="inline h-3.5 w-3.5 fill-[#e2b96f] text-[#a6772e] dark:text-[#e2b96f]" />
                  </span>
                </p>
              </div>

              {/* Direct EVM Receive Address Card */}
              <div className="rounded-xl border border-[#b8893e]/25 bg-[#e2b96f]/[0.06] p-4 dark:border-[#e2b96f]/20 dark:bg-[#e2b96f]/[0.045]">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-[#9a6b24] uppercase dark:text-[#e2b96f]">
                    EVM Receive Address · ETH, USDC, USDT &amp; ERC-20s
                  </span>
                </div>

                <code className="block break-all rounded-lg border border-black/[0.08] bg-white/80 px-3.5 py-2.5 font-mono text-xs text-zinc-900 select-all sm:text-[13px] dark:border-white/[0.08] dark:bg-[#09090b]/90 dark:text-zinc-100">
                  {siteConfig.support.address}
                </code>

                <div className="mt-3 flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={handleCopyAddress}
                    className={`shimmer-effect inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition-all ${
                      copied
                        ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400/45 dark:bg-emerald-400/15 dark:text-emerald-300'
                        : 'border-[#a6772e]/45 bg-[#e2b96f]/20 text-[#7c5215] hover:border-[#a6772e]/75 hover:bg-[#e2b96f]/30 dark:border-[#e2b96f]/40 dark:bg-[#e2b96f]/15 dark:text-[#e2b96f] dark:hover:border-[#e2b96f]/70 dark:hover:bg-[#e2b96f]/24'
                    }`}
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Address Copied!' : 'Copy Address'}</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setShowQr((v) => !v)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition-all ${
                      showQr
                        ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white/25 dark:bg-white/[0.14] dark:text-white'
                        : 'border-black/12 bg-black/[0.03] text-zinc-700 hover:border-black/25 hover:text-zinc-950 dark:border-white/12 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white'
                    }`}
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>{showQr ? 'Hide QR' : 'Show QR'}</span>
                  </motion.button>
                </div>

                <AnimatePresence initial={false}>
                  {showQr && qrDataUrl && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3.5 flex flex-col items-center justify-center rounded-lg border border-black/[0.07] bg-white p-3.5 dark:border-white/10">
                        <img
                          src={qrDataUrl}
                          alt="EVM receive address QR code"
                          className="h-40 w-40 rounded"
                        />
                        <span className="mt-1.5 font-mono text-[10px] text-zinc-500">
                          Scan with any EVM wallet (Rabby, MetaMask, Rainbow, Coinbase)
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Supported EVM Networks */}
              <div>
                <div className="mb-2 font-mono text-[11px] font-semibold tracking-widest text-zinc-500 uppercase">
                  Supported EVM Networks (Same 0x Address)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {siteConfig.support.supportedChains.map((chain) => (
                    <span
                      key={chain}
                      className="rounded-md border border-black/[0.07] bg-black/[0.025] px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-zinc-400"
                    >
                      {chain}
                    </span>
                  ))}
                </div>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Same 0x address works across all EVM networks. Avoid sending non-EVM native
                  assets (BTC, SOL, TON, TRX).
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] px-6 py-3.5 font-mono text-[11px] text-zinc-500 sm:px-7 dark:border-white/[0.06] dark:text-zinc-400">
              <span>No wallet connection needed — send from any wallet you trust.</span>
              <a
                href={siteConfig.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#9a6b24] transition-colors hover:underline dark:text-[#e2b96f]"
              >
                <span>Star on GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
