import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Lock } from 'lucide-react';
import { siteConfig } from '../config/site';
import type { Challenge, FilterKey, PhaseInfo } from '../types/challenge';
import { ChallengeCard } from './ChallengeCard';
import { PhaseComingSoon } from './PhaseComingSoon';
import { PhaseSelector } from './PhaseSelector';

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
      {/* Active Phase Header Strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.24 }}
        className="glass-panel mb-6 flex flex-col justify-between gap-4 rounded-2xl px-4 py-4 sm:flex-row sm:items-center sm:px-5"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#a6772e] uppercase dark:text-[#e2b96f]">
              Phase {activePhase.roman}
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">·</span>
            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              Levels #{activePhase.rangeLabel}
            </span>

            {phaseLiveCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                {phaseLiveCount} / 20 Live
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#a6772e]/30 bg-[#e2b96f]/12 px-2 py-0.5 font-mono text-[10px] font-medium text-[#8a5f1d] dark:border-[#e2b96f]/30 dark:bg-[#e2b96f]/10 dark:text-[#e2b96f]">
                <Lock className="h-2.5 w-2.5" />
                Coming Soon
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 sm:text-xl dark:text-white">
              {activePhase.codename}
            </h2>
            <p className="text-xs text-zinc-500 sm:text-sm dark:text-zinc-400">
              {activePhase.tagline}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end">
          <PhaseSelector
            activePhaseId={activePhaseId}
            liveCountByPhase={liveCountByPhase}
            onSelectPhase={handlePhaseSwitch}
            variant="inline"
            align="right"
          />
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
            key={`phase-live-${activePhase.id}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Minimal filter & progress bar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] pb-4 dark:border-white/[0.07]">
              <div className="flex flex-wrap items-center gap-1">
                {FILTER_OPTIONS.map((opt) => {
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
            </div>

            {/* Challenges Grid */}
            <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
