import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import type { Challenge, FilterKey } from '../types/challenge';
import { ChallengeCard } from './ChallengeCard';

interface ChallengesSectionProps {
  challenges: Challenge[];
  liveCount: number;
  activeFilter: FilterKey;
  onFilterChange: (filter: FilterKey) => void;
  isSolved: (id: string) => boolean;
  solvedCount: number;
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
  liveCount,
  activeFilter,
  onFilterChange,
  isSolved,
  solvedCount,
  onSelectChallenge,
}: ChallengesSectionProps) {
  const [solvedOnly, setSolvedOnly] = useState(false);

  const counts = useMemo(() => {
    return {
      all: challenges.length,
      live: challenges.filter((c) => c.status === 'live').length,
      Easy: challenges.filter((c) => c.difficulty === 'Easy').length,
      Medium: challenges.filter((c) => c.difficulty === 'Medium').length,
      Hard: challenges.filter((c) => c.difficulty === 'Hard').length,
      Insane: challenges.filter((c) => c.difficulty === 'Insane').length,
    };
  }, [challenges]);

  const filtered = useMemo(() => {
    return challenges.filter((c) => {
      if (activeFilter === 'live' && c.status !== 'live') return false;
      if (activeFilter !== 'all' && activeFilter !== 'live' && c.difficulty !== activeFilter) {
        return false;
      }
      if (solvedOnly && !isSolved(c.id)) return false;
      return true;
    });
  }, [challenges, activeFilter, solvedOnly, isSolved]);

  return (
    <section id="challenges" className="relative z-10 mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      {/* Minimal filter & progress bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.28 }}
        className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] pb-4 dark:border-white/[0.07]"
      >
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
                      active ? 'text-[#a6772e] dark:text-[#e2b96f]' : 'text-zinc-400 dark:text-zinc-600'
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
            if (solvedCount > 0) setSolvedOnly((v) => !v);
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-all ${
            solvedOnly
              ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/45 dark:bg-emerald-400/12 dark:text-emerald-300'
              : solvedCount > 0
                ? 'cursor-pointer border-black/10 bg-black/[0.03] text-zinc-700 hover:border-emerald-500/45 hover:text-zinc-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-emerald-400/40 dark:hover:text-white'
                : 'cursor-default border-black/[0.07] bg-transparent text-zinc-400 dark:border-white/[0.07] dark:text-zinc-500'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>
            {solvedCount} / {liveCount} solved
          </span>
        </button>
      </motion.div>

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
    </section>
  );
}
