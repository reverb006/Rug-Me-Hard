import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCode2,
  Flame,
  FlaskConical,
  FolderOpen,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import { getGithubFileUrl, getGithubTreeUrl } from '../config/site';
import type { Challenge } from '../types/challenge';
import type { ChallengeRecord } from '../types/leaderboard';
import { renderInlineMarkdown, renderMarkdownBlock } from '../utils/format';
import { DIFFICULTY_BADGE_STYLES } from '../utils/difficulty';
import { getSubmitSolveUrl } from '../utils/leaderboard';

interface ChallengeModalProps {
  challenge: Challenge | null;
  solved: boolean;
  record?: ChallengeRecord;
  onToggleSolved: (id: string) => void;
  onClose: () => void;
}

export function ChallengeModal({
  challenge,
  solved,
  record,
  onToggleSolved,
  onClose,
}: ChallengeModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!challenge) return;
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
  }, [challenge, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [challenge?.id]);

  const handleCopy = async () => {
    if (!challenge?.runCommand) return;
    try {
      await navigator.clipboard.writeText(challenge.runCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <AnimatePresence>
      {challenge && (
        <motion.div
          key="challenge-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-md sm:p-6 dark:bg-black/82"
        >
          <motion.div
            key={challenge.id}
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-strong relative flex min-h-[76vh] max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl shadow-[0_32px_90px_rgba(9,9,11,0.28)] dark:shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
          >
            {/* Top platinum-champagne hairline */}
            <div className="h-[2px] w-full bg-gradient-to-r from-zinc-500/60 via-[#e2b96f] to-zinc-300/60" />

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-black/[0.07] px-6 py-5 sm:px-10 sm:py-7 dark:border-white/[0.07]">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs sm:text-sm">
                  <span className="text-zinc-500">#{challenge.id}</span>
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${DIFFICULTY_BADGE_STYLES[challenge.difficulty]}`}
                  >
                    {challenge.difficulty}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
                  {challenge.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  onClick={() => onToggleSolved(challenge.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-all ${
                    solved
                      ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/45 dark:bg-emerald-400/12 dark:text-emerald-300'
                      : 'border-black/12 bg-black/[0.03] text-zinc-700 hover:border-emerald-500/45 hover:text-zinc-950 dark:border-white/12 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-emerald-400/40 dark:hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{solved ? 'Solved' : 'Mark Solved'}</span>
                </motion.button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-black/[0.03] text-zinc-500 transition-colors hover:border-black/25 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:border-white/25 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6 sm:px-10 sm:py-8">
              {/* Challenge Records Strip (First Blood & Gas King) */}
              {challenge.status === 'live' && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-black/[0.025] px-4 py-3 font-mono text-xs sm:px-5 dark:border-white/[0.08] dark:bg-white/[0.025]">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <div className="flex items-center gap-2">
                      <Flame className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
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
                        <>
                          <span className="text-zinc-500 dark:text-zinc-400">Unclaimed</span>
                          <a
                            href={getSubmitSolveUrl(challenge, 'first-blood')}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-[#9a6b24] hover:underline dark:text-[#e2b96f]"
                          >
                            Claim →
                          </a>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Zap className="h-3.5 w-3.5 text-[#a6772e] dark:text-[#e2b96f]" />
                      <span className="text-zinc-500">Gas King:</span>
                      {record?.gasKing ? (
                        <>
                          <a
                            href={`https://github.com/${record.gasKing.github}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-zinc-900 hover:text-[#9a6b24] dark:text-zinc-100 dark:hover:text-[#e2b96f]"
                          >
                            @{record.gasKing.github}
                          </a>
                          <span className="text-zinc-500">
                            · {record.gasKing.gas.toLocaleString()} gas
                          </span>
                          <a
                            href={getSubmitSolveUrl(challenge, 'gas-king')}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-[#9a6b24] hover:underline dark:text-[#e2b96f]"
                          >
                            Beat →
                          </a>
                        </>
                      ) : (
                        <>
                          <span className="text-zinc-500 dark:text-zinc-400">Unclaimed</span>
                          <a
                            href={getSubmitSolveUrl(challenge, 'gas-king')}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-[#9a6b24] hover:underline dark:text-[#e2b96f]"
                          >
                            Set Record →
                          </a>
                        </>
                      )}
                    </div>
                  </div>

                  <a
                    href={getSubmitSolveUrl(challenge, 'solve')}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#a6772e]/35 bg-[#e2b96f]/12 px-2.5 py-1 text-[11px] font-semibold text-[#8a5d1c] transition-all hover:border-[#a6772e]/65 hover:bg-[#e2b96f]/22 dark:border-[#e2b96f]/30 dark:bg-[#e2b96f]/10 dark:text-[#e2b96f] dark:hover:border-[#e2b96f]/55 dark:hover:bg-[#e2b96f]/18"
                  >
                    <span>Submit Run</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {/* Scenario */}
              <div>
                <h3 className="mb-2.5 font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
                  Scenario
                </h3>
                {renderMarkdownBlock(challenge.scenario)}
              </div>

              {/* Objective */}
              <div className="rounded-xl border border-[#b8893e]/25 bg-[#e2b96f]/[0.07] p-5 sm:p-6 dark:border-[#e2b96f]/20 dark:bg-[#e2b96f]/[0.05]">
                <h3 className="mb-2 font-mono text-xs font-semibold tracking-widest text-[#9a6b24] uppercase dark:text-[#e2b96f]">
                  Objective
                </h3>
                {renderMarkdownBlock(challenge.objective)}
              </div>

              {/* Contract & Test File Tree */}
              <div>
                <h3 className="mb-2.5 font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
                  Files
                </h3>
                <div className="space-y-3.5 rounded-xl border border-black/[0.08] bg-black/[0.025] p-4 font-mono text-xs sm:p-5 sm:text-sm dark:border-white/[0.08] dark:bg-white/[0.025]">
                  {/* Source contracts branch */}
                  <div>
                    <a
                      href={getGithubTreeUrl(`src/${challenge.path || challenge.slug}`)}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-2 font-semibold text-zinc-800 transition-colors hover:text-[#a6772e] dark:text-zinc-200 dark:hover:text-[#e2b96f]"
                    >
                      <FolderOpen className="h-3.5 w-3.5 text-[#a6772e] dark:text-[#e2b96f]" />
                      <span>src/{challenge.path || challenge.slug}/</span>
                    </a>
                    <div className="mt-1.5 space-y-1 pl-2">
                      {challenge.contracts.map((file, idx) => {
                        const isLast = idx === challenge.contracts.length - 1;
                        return (
                          <div key={file} className="flex items-center gap-2">
                            <span className="select-none text-zinc-400 dark:text-zinc-600">
                              {isLast ? '└──' : '├──'}
                            </span>
                            <a
                              href={getGithubFileUrl(`src/${challenge.path || challenge.slug}/${file}`)}
                              target="_blank"
                              rel="noreferrer"
                              className="group inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-zinc-700 transition-colors hover:bg-[#e2b96f]/12 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-[#e2b96f]/10 dark:hover:text-white"
                            >
                              <FileCode2 className="h-3.5 w-3.5 text-[#a6772e]/90 dark:text-[#e2b96f]/90" />
                              <span>{file}</span>
                              <ExternalLink className="h-3 w-3 text-[#a6772e] opacity-0 transition-opacity group-hover:opacity-100 dark:text-[#e2b96f]" />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Test harness branch */}
                  {challenge.tests.length > 0 && (
                    <div className="border-t border-black/[0.06] pt-2.5 dark:border-white/[0.06]">
                      <a
                        href={getGithubTreeUrl(`test/${challenge.path || challenge.slug}`)}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex items-center gap-2 font-semibold text-zinc-800 transition-colors hover:text-emerald-700 dark:text-zinc-200 dark:hover:text-emerald-300"
                      >
                        <FolderOpen className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>test/{challenge.path || challenge.slug}/</span>
                      </a>
                      <div className="mt-1.5 space-y-1 pl-2">
                        {challenge.tests.map((file, idx) => {
                          const isLast = idx === challenge.tests.length - 1;
                          return (
                            <div key={file} className="flex items-center gap-2">
                              <span className="select-none text-zinc-400 dark:text-zinc-600">
                                {isLast ? '└──' : '├──'}
                              </span>
                              <a
                                href={getGithubFileUrl(`test/${challenge.path || challenge.slug}/${file}`)}
                                target="_blank"
                                rel="noreferrer"
                                className="group inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-zinc-700 transition-colors hover:bg-emerald-500/10 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-emerald-400/10 dark:hover:text-white"
                              >
                                <FlaskConical className="h-3.5 w-3.5 text-emerald-600/90 dark:text-emerald-400/90" />
                                <span>{file}</span>
                                <ExternalLink className="h-3 w-3 text-emerald-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-emerald-400" />
                              </a>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Rules */}
              {challenge.rules.length > 0 && (
                <div>
                  <h3 className="mb-2.5 font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
                    Rules
                  </h3>
                  <ul className="space-y-2">
                    {challenge.rules.map((rule, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a6772e] dark:bg-[#e2b96f]" />
                        <span>{renderInlineMarkdown(rule)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Run command — crisp dark terminal pill in both themes */}
              {challenge.runCommand && (
                <div>
                  <h3 className="mb-2.5 flex items-center gap-1.5 font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
                    <Terminal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Run
                  </h3>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-black/15 bg-[#0c0c0f] px-4 py-3.5 dark:border-white/10 dark:bg-[#09090b]">
                    <code className="overflow-x-auto whitespace-nowrap font-mono text-xs text-zinc-200 sm:text-sm">
                      <span className="mr-2 select-none text-[#e2b96f]">$</span>
                      {challenge.runCommand}
                    </code>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      onClick={handleCopy}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium transition-all ${
                        copied
                          ? 'border-emerald-400/45 bg-emerald-400/12 text-emerald-300'
                          : 'border-white/10 bg-white/[0.05] text-zinc-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </motion.button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
