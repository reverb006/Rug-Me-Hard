import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Layers, Lock } from 'lucide-react';
import { siteConfig } from '../config/site';
import type { PhaseInfo } from '../types/challenge';

interface PhaseSelectorProps {
  activePhaseId: number;
  liveCountByPhase: Record<number, number>;
  onSelectPhase: (phaseId: number) => void;
  variant?: 'navbar' | 'inline';
  align?: 'left' | 'right';
}

export function PhaseSelector({
  activePhaseId,
  liveCountByPhase,
  onSelectPhase,
  variant = 'navbar',
  align = 'left',
}: PhaseSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const phases = siteConfig.phases;
  const activePhase: PhaseInfo = phases.find((p) => p.id === activePhaseId) ?? phases[0];
  const activeLiveCount = liveCountByPhase[activePhase.id] ?? 0;
  const isActiveLive = activeLiveCount > 0;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleChoose = (phaseId: number) => {
    onSelectPhase(phaseId);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select wargame phase"
        className={`group inline-flex items-center gap-2 rounded-lg border font-mono text-xs font-medium transition-all ${
          variant === 'navbar'
            ? 'border-black/10 bg-black/[0.03] px-2.5 py-1.5 text-zinc-800 hover:border-[#a6772e]/50 hover:bg-[#e2b96f]/10 hover:text-zinc-950 sm:px-3 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-[#e2b96f]/45 dark:hover:bg-[#e2b96f]/10 dark:hover:text-[#e2b96f]'
            : 'border-[#a6772e]/35 bg-[#e2b96f]/[0.08] px-3 py-1.5 text-zinc-900 hover:border-[#a6772e]/60 hover:bg-[#e2b96f]/15 dark:border-[#e2b96f]/30 dark:bg-[#e2b96f]/[0.08] dark:text-zinc-100 dark:hover:border-[#e2b96f]/55 dark:hover:bg-[#e2b96f]/15'
        }`}
      >
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          {isActiveLive ? (
            <>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-emerald-400" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            </>
          ) : (
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#a6772e] dark:bg-[#e2b96f]" />
          )}
        </span>

        <span className="text-[#a6772e] dark:text-[#e2b96f]">Phase {activePhase.roman}</span>
        <span className="hidden text-zinc-300 lg:inline dark:text-zinc-700">·</span>
        <span
          className={
            variant === 'navbar'
              ? 'hidden max-w-[130px] truncate text-zinc-700 lg:inline dark:text-zinc-300'
              : 'hidden text-zinc-700 sm:inline dark:text-zinc-200'
          }
        >
          {activePhase.codename}
        </span>

        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-500 transition-transform duration-200 dark:text-zinc-400 ${
            open ? 'rotate-180 text-[#a6772e] dark:text-[#e2b96f]' : ''
          }`}
        />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="Wargame phases"
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`glass-panel-strong absolute top-full z-50 mt-2.5 w-[min(360px,calc(100vw-1.5rem))] overflow-hidden rounded-2xl p-2 shadow-[0_24px_64px_rgba(0,0,0,0.22)] dark:shadow-[0_28px_80px_rgba(0,0,0,0.72)] ${
              align === 'right' ? 'right-0' : '-left-10 sm:left-0'
            }`}
          >
            {/* Header */}
            <div className="mb-1.5 flex items-center justify-between border-b border-black/[0.06] px-2.5 pt-1.5 pb-2 dark:border-white/[0.07]">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-zinc-500 uppercase dark:text-zinc-400">
                <Layers className="h-3 w-3 text-[#a6772e] dark:text-[#e2b96f]" />
                Select Phase
              </span>
              <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                5 Phases · 100 Levels
              </span>
            </div>

            {/* Phase Options */}
            <div className="space-y-1">
              {phases.map((phase) => {
                const liveCount = liveCountByPhase[phase.id] ?? 0;
                const isLive = liveCount > 0;
                const selected = phase.id === activePhaseId;

                return (
                  <button
                    key={phase.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleChoose(phase.id)}
                    className={`group/item relative flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-all ${
                      selected
                        ? 'border border-[#a6772e]/35 bg-[#e2b96f]/[0.11] dark:border-[#e2b96f]/35 dark:bg-[#e2b96f]/[0.10]'
                        : 'border border-transparent hover:border-black/[0.07] hover:bg-black/[0.035] dark:hover:border-white/[0.08] dark:hover:bg-white/[0.045]'
                    }`}
                  >
                    {/* Roman Emblem */}
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-display text-xs font-bold tracking-wider transition-colors ${
                        selected
                          ? 'border-[#a6772e]/45 bg-[#e2b96f]/20 text-[#8a5f1d] dark:border-[#e2b96f]/50 dark:bg-[#e2b96f]/15 dark:text-[#e2b96f]'
                          : isLive
                            ? 'border-black/10 bg-black/[0.04] text-zinc-800 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-200'
                            : 'border-black/[0.07] bg-black/[0.025] text-zinc-400 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-zinc-500'
                      }`}
                    >
                      {phase.roman}
                    </div>

                    {/* Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            className={`truncate font-display text-sm font-semibold ${
                              selected
                                ? 'text-zinc-950 dark:text-white'
                                : isLive
                                  ? 'text-zinc-900 dark:text-zinc-100'
                                  : 'text-zinc-700 dark:text-zinc-300'
                            }`}
                          >
                            {phase.codename}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                            #{phase.rangeLabel}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {isLive ? (
                            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
                              <span className="h-1 w-1 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                              {liveCount}/20
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md border border-black/10 bg-black/[0.035] px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400">
                              <Lock className="h-2.5 w-2.5 text-[#a6772e] dark:text-[#e2b96f]" />
                              Soon
                            </span>
                          )}
                          {selected && (
                            <Check className="h-3.5 w-3.5 text-[#a6772e] dark:text-[#e2b96f]" />
                          )}
                        </div>
                      </div>

                      <p className="mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                        {phase.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
