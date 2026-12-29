import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Lock, Sparkles, Star } from 'lucide-react';
import { siteConfig } from '../config/site';
import type { Difficulty, PhaseInfo } from '../types/challenge';
import { DIFFICULTY_BADGE_STYLES } from '../utils/difficulty';

interface PhaseComingSoonProps {
  phase: PhaseInfo;
  phaseOneLiveCount: number;
  onBackToPhaseOne: () => void;
}

const TIER_PREVIEW: { tier: number; difficulty: Difficulty; offsetStart: number; offsetEnd: number }[] = [
  { tier: 1, difficulty: 'Easy', offsetStart: 0, offsetEnd: 4 },
  { tier: 2, difficulty: 'Medium', offsetStart: 5, offsetEnd: 9 },
  { tier: 3, difficulty: 'Hard', offsetStart: 10, offsetEnd: 14 },
  { tier: 4, difficulty: 'Insane', offsetStart: 15, offsetEnd: 19 },
];

export function PhaseComingSoon({
  phase,
  phaseOneLiveCount,
  onBackToPhaseOne,
}: PhaseComingSoonProps) {
  return (
    <motion.div
      key={`coming-soon-${phase.id}`}
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.985 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="glass-panel-strong border-beam border-beam-always locked-stripes relative overflow-hidden rounded-2xl p-6 sm:p-10"
    >
      {/* Subtle champagne ambient corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[420px] -translate-x-1/2 rounded-full bg-[#e2b96f]/[0.14] blur-[90px] dark:bg-[#e2b96f]/[0.11]"
      />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        {/* Status Eyebrow Badges */}
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#a6772e]/35 bg-[#e2b96f]/12 px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#8a5f1d] uppercase dark:border-[#e2b96f]/35 dark:bg-[#e2b96f]/10 dark:text-[#e2b96f]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#a6772e] opacity-75 dark:bg-[#e2b96f]" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#a6772e] dark:bg-[#e2b96f]" />
            </span>
            Phase {phase.roman} · Coming Soon
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-black/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-300">
            <Lock className="h-3 w-3 text-[#a6772e] dark:text-[#e2b96f]" />
            Challenges #{phase.rangeLabel}
          </span>
        </div>

        {/* Phase Title & Tagline */}
        <h2 className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl">
          <span className="text-gradient-titanium">Phase {phase.roman}:</span>{' '}
          <span className="text-gradient-gold-sheen">{phase.codename}</span>
        </h2>

        <p className="mt-2 font-mono text-xs tracking-wide text-[#a6772e] uppercase sm:text-sm dark:text-[#e2b96f]">
          {phase.tagline}
        </p>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
          {phase.description}
        </p>

        {/* Focus Area Intel Chips */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {phase.focusTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white/75 px-3 py-1.5 font-mono text-[11px] font-medium text-zinc-700 dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-zinc-300"
            >
              <Sparkles className="h-3 w-3 text-[#a6772e] dark:text-[#e2b96f]" />
              {tag}
            </span>
          ))}
        </div>

        {/* 4-Tier Locked Preview Track */}
        <div className="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
          {TIER_PREVIEW.map((item) => {
            const badgeClass = DIFFICULTY_BADGE_STYLES[item.difficulty];
            const fromNum = String(phase.rangeStart + item.offsetStart).padStart(2, '0');
            const toNum = String(phase.rangeStart + item.offsetEnd).padStart(2, '0');

            return (
              <div
                key={item.tier}
                className="rounded-xl border border-black/[0.07] bg-white/60 p-3.5 backdrop-blur-md dark:border-white/[0.07] dark:bg-black/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase dark:text-zinc-500">
                    Tier {item.tier}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${badgeClass}`}
                  >
                    {item.difficulty}
                  </span>
                </div>

                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="font-mono text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    #{fromNum}–{toNum}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                    <Lock className="h-2.5 w-2.5" />
                    5 levels
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTAs */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onBackToPhaseOne}
            className="shimmer-effect inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 font-mono text-xs font-semibold text-white shadow-[0_8px_24px_rgba(9,9,11,0.18)] transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:shadow-[0_8px_28px_rgba(255,255,255,0.12)] dark:hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Play Phase I ({phaseOneLiveCount} Live)</span>
          </motion.button>

          <a
            href={siteConfig.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-black/12 bg-black/[0.03] px-5 py-2.5 font-mono text-xs font-medium text-zinc-800 transition-all hover:border-[#a6772e]/50 hover:bg-[#e2b96f]/10 hover:text-zinc-950 dark:border-white/12 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-[#e2b96f]/45 dark:hover:bg-[#e2b96f]/10 dark:hover:text-[#e2b96f]"
          >
            <Star className="h-3.5 w-3.5 text-[#a6772e] dark:text-[#e2b96f]" />
            <span>Watch Repo for Phase {phase.roman} Drops</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </motion.div>
  );
}
