import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { siteConfig } from '../config/site';
import type { Challenge, FilterKey, PhaseInfo } from '../types/challenge';
import { ChallengeCard } from './ChallengeCard';
import { PhaseComingSoon } from './PhaseComingSoon';

interface ChallengesSectionProps {
  challenges: Challenge[];
  activePhaseId: number;
  liveCountByPhase: Record<number, number>;
  onSelectPhase: (phaseId: number) => void;
  activeFilter: FilterKey;
  onFilterChange: (filter: FilterKey) => void;
  isSolved: (id: string) => boolean;
  onSelectChallenge: (challenge: Challenge) => void;
}

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'live', label: 'Live' },
  { key: 'Easy', label: 'Easy' },
  { key: 'Medium', label: 'Medium' },
  { key: 'Hard', label: 'Hard' },
  { key: 'Insane', label: 'Insane' },
];

export function ChallengesSection({
  challenges,
  activePhaseId,
  liveCountByPhase,
  onSelectPhase,
  activeFilter,
  onFilterChange,
  isSolved,
  onSelectChallenge,
}: ChallengesSectionProps) {
  const [solvedOnly, setSolvedOnly] = useState(false);

  const activePhase: PhaseInfo =
    siteConfig.phases.find((p) => p.id === activePhaseId) ?? siteConfig.phases[0];

  const phaseChallenges = useMemo(() => {
    return challenges.filter((c) => {
      const phase = c.phase ?? Math.ceil(c.number / 20);
      return phase === activePhase.id;
    });
  }, [challenges, activePhase.id]);

  const phaseLiveCount = useMemo(
    () => phaseChallenges.filter((c) => c.status === 'live').length,
    [phaseChallenges],
  );

  const isPreviewOnlyPhase = phaseChallenges.length > 0 && phaseLiveCount === 0;

  const phaseSolvedCount = useMemo(
    () => phaseChallenges.filter((c) => c.status === 'live' && isSolved(c.id)).length,
    [phaseChallenges, isSolved],
  );

  const counts = useMemo(() => {
    return {
      all: phaseChallenges.length,
      live: phaseLiveCount,
      Easy: phaseChallenges.filter((c) => c.difficulty === 'Easy').length,
      Medium: phaseChallenges.filter((c) => c.difficulty === 'Medium').length,
      Hard: phaseChallenges.filter((c) => c.difficulty === 'Hard').length,
      Insane: phaseChallenges.filter((c) => c.difficulty === 'Insane').length,
    };
  }, [phaseChallenges, phaseLiveCount]);

  const visibleFilterOptions = useMemo(
    () =>
      isPreviewOnlyPhase
        ? FILTER_OPTIONS.filter((opt) => opt.key !== 'live')
        : FILTER_OPTIONS,
    [isPreviewOnlyPhase],
  );

  const filtered = useMemo(() => {
    return phaseChallenges.filter((c) => {
      if (activeFilter === 'live' && c.status !== 'live') return false;
      if (activeFilter !== 'all' && activeFilter !== 'live' && c.difficulty !== activeFilter) {
        return false;
      }
      if (solvedOnly && !isSolved(c.id)) return false;
      return true;
    });
  }, [phaseChallenges, activeFilter, solvedOnly, isSolved]);

  const handlePhaseSwitch = (phaseId: number) => {
    setSolvedOnly(false);
    onSelectPhase(phaseId);
  };

  return (
    <section
      id="challenges"
      className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-4 pb-20 sm:px-6"
    >
      {/* Open, minimal editorial Phase title (outside any button) + sleek Roman quick-switcher */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.24 }}
        className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase">
            <span className="font-semibold text-[#a6772e] dark:text-[#e2b96f]">
              Phase {activePhase.roman}
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <span className="text-zinc-500 dark:text-zinc-400">#{activePhase.rangeLabel}</span>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            {phaseLiveCount > 0 ? (
              <span className="text-emerald-700 dark:text-emerald-400">
                {phaseLiveCount} Live
              </span>
            ) : (
              <span className="text-[#a6772e] dark:text-[#e2b96f]">Coming Soon</span>
            )}
          </div>

          <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] text-zinc-950 sm:text-3xl dark:text-white">
            {activePhase.codename}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 sm:text-sm dark:text-zinc-400">
            {activePhase.tagline}
          </p>
        </div>

        {/* Minimal Roman numeral phase switcher */}
        <div
          role="tablist"
          aria-label="Phases"
          className="inline-flex w-fit items-center gap-0.5 self-start rounded-xl border border-black/[0.08] bg-black/[0.025] p-1 sm:self-auto dark:border-white/[0.08] dark:bg-white/[0.03]"
        >
          {siteConfig.phases.map((phase) => {
            const active = phase.id === activePhaseId;
            const isLive = (liveCountByPhase[phase.id] ?? 0) > 0;
            return (
              <button
                key={phase.id}
                type="button"
                role="tab"
                aria-selected={active}
                title={`Phase ${phase.roman} — ${phase.codename}${isLive ? '' : ' (Coming Soon)'}`}
                onClick={() => handlePhaseSwitch(phase.id)}
                className={`relative rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                  active
                    ? 'text-[#8a5f1d] dark:text-[#e2b96f]'
                    : isLive
                      ? 'text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white'
                      : 'text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activePhaseTab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg border border-[#a6772e]/30 bg-white shadow-xs dark:border-[#e2b96f]/30 dark:bg-white/[0.08] dark:shadow-none"
                  />
                )}
                <span className="relative z-10">{phase.roman}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {phaseChallenges.length === 0 ? (
          <PhaseComingSoon
            key={`phase-soon-${activePhase.id}`}
            phase={activePhase}
            phaseOneLiveCount={liveCountByPhase[1] ?? 0}
            onBackToPhaseOne={() => handlePhaseSwitch(1)}
          />
        ) : (
          <motion.div
            key={`phase-grid-${activePhase.id}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Minimal filter & progress bar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] pb-4 dark:border-white/[0.07]">
              <div className="flex flex-wrap items-center gap-1">
                {visibleFilterOptions.map((opt) => {
                  const active = activeFilter === opt.key && !solvedOnly;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setSolvedOnly(false);
                        onFilterChange(opt.key);
                      }}
                      className={`relative rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                        active
                          ? 'text-zinc-950 dark:text-white'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="challengeFilterPill"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="absolute inset-0 rounded-lg border border-black/15 bg-black/[0.06] dark:border-white/15 dark:bg-white/[0.09]"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <span>{opt.label}</span>
                        <span
                          className={`text-[10px] ${
                            active
                              ? 'text-[#a6772e] dark:text-[#e2b96f]'
                              : 'text-zinc-400 dark:text-zinc-600'
                          }`}
                        >
                          {counts[opt.key]}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {isPreviewOnlyPhase ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.07] px-3 py-1.5 font-mono text-xs text-zinc-400 dark:border-white/[0.07] dark:text-zinc-500">
                  0 / {phaseChallenges.length} live
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (phaseSolvedCount > 0) setSolvedOnly((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-all ${
                    solvedOnly
                      ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/45 dark:bg-emerald-400/12 dark:text-emerald-300'
                      : phaseSolvedCount > 0
                        ? 'cursor-pointer border-black/10 bg-black/[0.03] text-zinc-700 hover:border-emerald-500/45 hover:text-zinc-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-emerald-400/40 dark:hover:text-white'
                        : 'cursor-default border-black/[0.07] bg-transparent text-zinc-400 dark:border-white/[0.07] dark:text-zinc-500'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    {phaseSolvedCount} / {phaseLiveCount} solved
                  </span>
                </button>
              )}
            </div>

            {/* Challenges Grid (+ Light Frosted Veil & Scroll-Floating Coming Soon Card) */}
            <div className="relative">
              {isPreviewOnlyPhase && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 rounded-2xl bg-gradient-to-b from-transparent via-[#fafafa]/15 to-[#fafafa]/50 dark:via-[#09090b]/20 dark:to-[#09090b]/55"
                  />

                  <div className="pointer-events-none absolute inset-0 z-20 flex items-start justify-center px-4 py-8">
                    <motion.div
                      animate={{ y: [0, -7, 0] }}
                      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                      className="glass-panel-strong border-beam border-beam-always pointer-events-auto sticky top-[32vh] w-full max-w-md rounded-2xl px-7 py-7 text-center shadow-[0_24px_72px_rgba(0,0,0,0.18)] dark:shadow-[0_28px_90px_rgba(0,0,0,0.78)]"
                    >
                      <div className="inline-flex items-center gap-2 rounded-full border border-[#a6772e]/30 bg-[#e2b96f]/10 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#8a5f1d] uppercase dark:border-[#e2b96f]/30 dark:bg-[#e2b96f]/10 dark:text-[#e2b96f]">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#a6772e] opacity-75 dark:bg-[#e2b96f]" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#a6772e] dark:bg-[#e2b96f]" />
                        </span>
                        Phase {activePhase.roman} · In Development
                      </div>

                      <h3 className="text-gradient-gold-sheen mt-4 font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                        Coming Soon
                      </h3>

                      <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
                        {phaseChallenges.length} new challenges (#{activePhase.rangeLabel}) are
                        currently being forged for{' '}
                        <span className="font-medium text-zinc-900 dark:text-zinc-200">
                          {activePhase.codename}
                        </span>
                        .
                      </p>

                      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handlePhaseSwitch(1)}
                          className="shimmer-effect inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 font-mono text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          <span>Play Phase I ({liveCountByPhase[1] ?? 0} Live)</span>
                        </button>

                        <a
                          href={siteConfig.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-black/12 bg-black/[0.03] px-3.5 py-2 font-mono text-xs font-medium text-zinc-700 transition-colors hover:border-[#a6772e]/45 hover:text-zinc-950 dark:border-white/12 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-[#e2b96f]/45 dark:hover:text-[#e2b96f]"
                        >
                          <span>Watch Repo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </motion.div>
                  </div>
                </>
              )}

              <motion.div
                layout
                className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 ${
                  isPreviewOnlyPhase ? 'pointer-events-none opacity-85 blur-[1px] select-none' : ''
                }`}
              >
                {filtered.map((challenge, idx) => (
                  <ChallengeCard
                    key={challenge.id}
                    challenge={challenge}
                    solved={isSolved(challenge.id)}
                    index={idx}
                    onSelect={onSelectChallenge}
                  />
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
