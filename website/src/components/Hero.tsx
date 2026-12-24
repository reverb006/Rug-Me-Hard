import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Github } from 'lucide-react';
import { siteConfig } from '../config/site';
import { MagneticButton } from './MagneticButton';
import { TextScramble } from './TextScramble';

const CLONE_CMD = `git clone --recursive ${siteConfig.cloneUrl}`;

interface HeroProps {
  isWinterSeason: boolean;
}

export function Hero({ isWinterSeason }: HeroProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CLONE_CMD);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <section className="relative z-10 mx-auto max-w-4xl px-4 pt-28 pb-12 text-center sm:px-6 sm:pt-36 sm:pb-16">
      {/* Subtle eyebrow */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mb-4 inline-flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] tracking-[0.24em] text-zinc-500 uppercase dark:text-zinc-400"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#a6772e] dark:bg-[#e2b96f]" />
        <span>Foundry DeFi Security Wargame</span>
        {isWinterSeason && (
          <span className="text-[#a6772e] dark:text-[#e2b96f]">• Happy Holidays ✦</span>
        )}
      </motion.div>

      {/* Bold display title in brushed platinum + gleaming liquid gold */}
      <motion.h1
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="font-display text-5xl font-bold tracking-[-0.04em] sm:text-7xl"
      >
        <TextScramble text="RUG ME" className="text-gradient-titanium cursor-default" />{' '}
        <TextScramble text="HARD" className="text-gradient-gold-sheen cursor-default" durationMs={1050} />
      </motion.h1>

      {/* Single crisp tagline */}
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400"
      >
        Drain the vaults. Break the invariants.{' '}
        <span className="font-medium text-zinc-900 dark:text-zinc-200">
          Progressive real-world Solidity &amp; DeFi exploits.
        </span>
      </motion.p>

      {/* Compact inline clone command + crisp high-contrast GitHub button */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
      >
        <div className="glass-panel flex max-w-full items-center gap-3 rounded-xl px-3.5 py-2.5 dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
          <code className="overflow-x-auto whitespace-nowrap font-mono text-xs text-zinc-800 dark:text-zinc-300">
            <span className="mr-2 select-none text-[#a6772e] dark:text-[#e2b96f]">$</span>
            {CLONE_CMD}
          </code>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={handleCopy}
            aria-label="Copy clone command"
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium transition-all ${
              copied
                ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/12 dark:text-emerald-300'
                : 'border-black/10 bg-black/[0.04] text-zinc-700 hover:border-black/25 hover:text-zinc-950 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white'
            }`}
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </motion.button>
        </div>

        <MagneticButton
          href={siteConfig.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="shimmer-effect inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 font-mono text-xs font-semibold text-white shadow-[0_8px_24px_rgba(9,9,11,0.18)] transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:shadow-[0_8px_28px_rgba(255,255,255,0.12)] dark:hover:bg-white"
        >
          <Github className="h-3.5 w-3.5" />
          <span>View Repo</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </MagneticButton>
      </motion.div>
    </section>
  );
}
