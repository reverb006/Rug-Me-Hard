import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crown, ExternalLink, Flame, Trophy, X, Zap } from 'lucide-react';
import type { Challenge } from '../types/challenge';
import type { ChallengeRecord, PlayerStanding } from '../types/leaderboard';
import { DIFFICULTY_BADGE_STYLES } from '../utils/difficulty';
import {
  FIRST_BLOOD_BONUS,
  GAS_KING_BONUS,
  POINTS_BY_DIFFICULTY,
  getSubmitSolveUrl,
} from '../utils/leaderboard';

interface LeaderboardModalProps {
  open: boolean;
  onClose: () => void;
  standings: PlayerStanding[];
  recordsByChallenge: Record<string, ChallengeRecord>;
  challenges: Challenge[];
}

type LeaderboardTab = 'rankings' | 'crowns';

export function LeaderboardModal({
  open,
  onClose,
  standings,
  recordsByChallenge,
  challenges,
}: LeaderboardModalProps) {
  const [tab, setTab] = useState<LeaderboardTab>('rankings');
  const liveChallenges = challenges.filter((c) => c.status === 'live');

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

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="leaderboard-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-md sm:p-6 dark:bg-black/82"
        >
          <motion.div
            key="leaderboard-modal-card"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-strong relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-[0_32px_90px_rgba(9,9,11,0.28)] dark:shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
          >
            {/* Top platinum-champagne hairline */}
            <div className="h-[2px] w-full bg-gradient-to-r from-zinc-500/60 via-[#e2b96f] to-zinc-300/60" />

            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/[0.07] px-6 py-5 sm:px-8 sm:py-6 dark:border-white/[0.07]">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#9a6b24] uppercase dark:text-[#e2b96f]">
                  <Trophy className="h-3.5 w-3.5" />
                  <span>Hall of Ruggers</span>
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
                  Leaderboard
                </h2>
                <p className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  Verified Foundry runs · First Blood &amp; stealable Gas King crowns
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={getSubmitSolveUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="shimmer-effect inline-flex items-center gap-1.5 rounded-lg border border-[#a6772e]/40 bg-[#e2b96f]/15 px-3 py-1.5 font-mono text-xs font-semibold text-[#8a5d1c] transition-all hover:border-[#a6772e]/70 hover:bg-[#e2b96f]/25 dark:border-[#e2b96f]/35 dark:bg-[#e2b96f]/12 dark:text-[#e2b96f] dark:hover:border-[#e2b96f]/60 dark:hover:bg-[#e2b96f]/20"
                >
                  <span>Submit Run</span>
                  <ExternalLink className="h-3 w-3" />
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close leaderboard"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-black/[0.03] text-zinc-500 transition-colors hover:border-black/25 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:border-white/25 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center justify-between gap-4 border-b border-black/[0.06] px-6 py-3 sm:px-8 dark:border-white/[0.06]">
              <div className="inline-flex items-center gap-1 rounded-lg border border-black/[0.07] bg-black/[0.025] p-1 font-mono text-xs dark:border-white/[0.07] dark:bg-white/[0.03]">
                <button
                  type="button"
                  onClick={() => setTab('rankings')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-all ${
                    tab === 'rankings'
                      ? 'bg-zinc-900 text-white shadow-sm dark:bg-white/[0.12] dark:text-zinc-50'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  <Trophy className="h-3 w-3" />
                  <span>Rankings</span>
                  <span className="text-[10px] opacity-70">({standings.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('crowns')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-all ${
                    tab === 'crowns'
                      ? 'bg-zinc-900 text-white shadow-sm dark:bg-white/[0.12] dark:text-zinc-50'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  <Crown className="h-3 w-3" />
                  <span>Challenge Crowns</span>
                  <span className="text-[10px] opacity-70">({liveChallenges.length})</span>
                </button>
              </div>

              <div className="hidden font-mono text-[11px] text-zinc-500 sm:block dark:text-zinc-400">
                +{FIRST_BLOOD_BONUS} First Blood · +{GAS_KING_BONUS} Gas King
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 sm:px-8 sm:py-6">
              {tab === 'rankings' ? (
                standings.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-black/12 bg-black/[0.015] px-6 py-12 text-center dark:border-white/10 dark:bg-white/[0.015]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#b8893e]/30 bg-[#e2b96f]/12 text-[#9a6b24] dark:border-[#e2b96f]/30 dark:bg-[#e2b96f]/10 dark:text-[#e2b96f]">
                      <Trophy className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      All crowns are unclaimed.
                    </h3>
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-500 sm:text-sm dark:text-zinc-400">
                      Be the first auditor on the board — claim First Blood on any live challenge or
                      set the baseline Gas King record for others to beat.
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px]">
                      <span
                        className={`rounded-md border px-2.5 py-1 font-medium ${DIFFICULTY_BADGE_STYLES.Easy}`}
                      >
                        Easy {POINTS_BY_DIFFICULTY.Easy}
                      </span>
                      <span
                        className={`rounded-md border px-2.5 py-1 font-medium ${DIFFICULTY_BADGE_STYLES.Medium}`}
                      >
                        Medium {POINTS_BY_DIFFICULTY.Medium}
                      </span>
                      <span
                        className={`rounded-md border px-2.5 py-1 font-medium ${DIFFICULTY_BADGE_STYLES.Hard}`}
                      >
                        Hard {POINTS_BY_DIFFICULTY.Hard}
                      </span>
                      <span
                        className={`rounded-md border px-2.5 py-1 font-medium ${DIFFICULTY_BADGE_STYLES.Insane}`}
                      >
                        Insane {POINTS_BY_DIFFICULTY.Insane}
                      </span>
                      <span className="rounded-md border border-[#b8893e]/30 bg-[#e2b96f]/10 px-2.5 py-1 text-[#9a6b24] dark:border-[#e2b96f]/25 dark:text-[#e2b96f]">
                        +{FIRST_BLOOD_BONUS} First Blood · +{GAS_KING_BONUS} Gas King
                      </span>
                    </div>

                    <a
                      href={getSubmitSolveUrl(undefined, 'first-blood')}
                      target="_blank"
                      rel="noreferrer"
                      className="shimmer-effect mt-6 inline-flex items-center gap-2 rounded-lg border border-[#a6772e]/45 bg-[#e2b96f]/18 px-4 py-2 font-mono text-xs font-semibold text-[#8a5d1c] transition-all hover:border-[#a6772e]/75 hover:bg-[#e2b96f]/28 dark:border-[#e2b96f]/40 dark:bg-[#e2b96f]/14 dark:text-[#e2b96f] dark:hover:border-[#e2b96f]/70 dark:hover:bg-[#e2b96f]/22"
                    >
                      <Flame className="h-3.5 w-3.5" />
                      <span>Claim First Blood</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {standings.map((player) => (
                      <div
                        key={player.github}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.07] bg-black/[0.02] px-4 py-3 transition-colors hover:border-[#b8893e]/35 dark:border-white/[0.07] dark:bg-white/[0.025] dark:hover:border-[#e2b96f]/30"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-7 text-center font-mono text-xs font-bold ${
                              player.rank === 1
                                ? 'text-[#9a6b24] dark:text-[#e2b96f]'
                                : player.rank === 2
                                  ? 'text-zinc-600 dark:text-zinc-300'
                                  : player.rank === 3
                                    ? 'text-amber-700 dark:text-amber-500'
                                    : 'text-zinc-400 dark:text-zinc-500'
                            }`}
                          >
                            #{player.rank}
                          </span>
                          <img
                            src={`https://github.com/${player.github}.png?size=64`}
                            alt={player.github}
                            loading="lazy"
                            className="h-8 w-8 rounded-full border border-black/10 object-cover dark:border-white/10"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <a
                                href={`https://github.com/${player.github}`}
                                target="_blank"
                                rel="noreferrer"
                                className="font-mono text-sm font-semibold text-zinc-900 transition-colors hover:text-[#9a6b24] dark:text-zinc-100 dark:hover:text-[#e2b96f]"
                              >
                                @{player.github}
                              </a>
                              <span className="rounded border border-black/[0.08] bg-black/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-400">
                                {player.rankTitle}
                              </span>
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                              {player.solvedCount}/{liveChallenges.length} live solved
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 font-mono text-xs">
                          <span
                            title="First Blood crowns"
                            className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400"
                          >
                            <Flame className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
                            <span>{player.firstBloods}</span>
                          </span>
                          <span
                            title="Active Gas King crowns"
                            className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400"
                          >
                            <Zap className="h-3.5 w-3.5 text-[#a6772e] dark:text-[#e2b96f]" />
                            <span>{player.gasKings}</span>
                          </span>
                          <span className="min-w-[74px] text-right font-semibold text-zinc-900 dark:text-zinc-100">
                            {player.points.toLocaleString()} pts
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div className="space-y-2.5">
                  {liveChallenges.map((challenge) => {
                    const record = recordsByChallenge[challenge.id];
                    return (
                      <div
                        key={challenge.id}
                        className="rounded-xl border border-black/[0.07] bg-black/[0.02] p-4 dark:border-white/[0.07] dark:bg-white/[0.025]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-zinc-500">#{challenge.id}</span>
                            <span className="font-display text-sm font-semibold text-zinc-900 sm:text-base dark:text-zinc-100">
                              {challenge.title}
                            </span>
                            <span
                              className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${DIFFICULTY_BADGE_STYLES[challenge.difficulty]}`}
                            >
                              {challenge.difficulty}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-zinc-500">
                            {(record?.solverCount ?? 0) === 1
                              ? '1 verified run'
                              : `${record?.solverCount ?? 0} verified runs`}
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {/* First Blood */}
                          <div className="flex items-center justify-between gap-2 rounded-lg border border-black/[0.06] bg-black/[0.02] px-3 py-2 font-mono text-xs dark:border-white/[0.06] dark:bg-white/[0.02]">
                            <div className="flex items-center gap-2">
                              <Flame className="h-3.5 w-3.5 shrink-0 text-rose-500 dark:text-rose-400" />
                              <span className="text-zinc-500">First Blood:</span>
                              {record?.firstBlood ? (
                                <a
                                  href={`https://github.com/${record.firstBlood.github}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-semibold text-zinc-900 hover:text-[#9a6b24] dark:text-zinc-100 dark:hover:text-[#e2b96f]"
                                >
                                  @{record.firstBlood.github}
                                </a>
                              ) : (
                                <span className="text-zinc-400 dark:text-zinc-500">Unclaimed</span>
                              )}
                            </div>
                            {!record?.firstBlood && (
                              <a
                                href={getSubmitSolveUrl(challenge, 'first-blood')}
                                target="_blank"
                                rel="noreferrer"
                                className="shrink-0 text-[11px] font-semibold text-[#9a6b24] hover:underline dark:text-[#e2b96f]"
                              >
                                Claim →
                              </a>
                            )}
                          </div>

                          {/* Gas King */}
                          <div className="flex items-center justify-between gap-2 rounded-lg border border-black/[0.06] bg-black/[0.02] px-3 py-2 font-mono text-xs dark:border-white/[0.06] dark:bg-white/[0.02]">
                            <div className="flex min-w-0 items-center gap-2">
                              <Zap className="h-3.5 w-3.5 shrink-0 text-[#a6772e] dark:text-[#e2b96f]" />
                              <span className="shrink-0 text-zinc-500">Gas King:</span>
                              {record?.gasKing ? (
                                <span className="truncate">
                                  <a
                                    href={`https://github.com/${record.gasKing.github}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-semibold text-zinc-900 hover:text-[#9a6b24] dark:text-zinc-100 dark:hover:text-[#e2b96f]"
                                  >
                                    @{record.gasKing.github}
                                  </a>{' '}
                                  <span className="text-zinc-500">
                                    · {record.gasKing.gas.toLocaleString()} gas
                                  </span>
                                </span>
                              ) : (
                                <span className="text-zinc-400 dark:text-zinc-500">Unclaimed</span>
                              )}
                            </div>
                            <a
                              href={getSubmitSolveUrl(challenge, 'gas-king')}
                              target="_blank"
                              rel="noreferrer"
                              className="shrink-0 text-[11px] font-semibold text-[#9a6b24] hover:underline dark:text-[#e2b96f]"
                            >
                              {record?.gasKing ? 'Beat →' : 'Set →'}
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-black/[0.06] px-6 py-3.5 font-mono text-[11px] text-zinc-500 sm:px-8 dark:border-white/[0.06] dark:text-zinc-400">
              Solve locally in Foundry → Submit repo or unlisted gist via GitHub Issue → Verified
              runs go live here.
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
