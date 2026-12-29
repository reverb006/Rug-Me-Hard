import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { siteConfig } from '../config/site';

interface PhaseSelectorProps {
  activePhaseId: number;
  liveCountByPhase: Record<number, number>;
  onSelectPhase: (phaseId: number) => void;
  align?: 'left' | 'right';
}

export function PhaseSelector({
  activePhaseId,
  liveCountByPhase,
  onSelectPhase,
  align = 'left',
}: PhaseSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const phases = siteConfig.phases;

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
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Switch wargame phase"
        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono text-xs font-medium transition-colors ${
          open
            ? 'bg-black/[0.06] text-zinc-950 dark:bg-white/[0.08] dark:text-[#e2b96f]'
            : 'text-zinc-600 hover:bg-black/[0.04] hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-zinc-100'
        }`}
      >
        <span>Phases</span>
        <ChevronDown
          className={`h-3 w-3 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#a6772e] dark:text-[#e2b96f]' : 'opacity-70'
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="Wargame phases"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className={`glass-panel-strong absolute top-full z-50 mt-2 w-[264px] rounded-xl p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.18)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.72)] ${
              align === 'right' ? 'right-0' : '-left-6 sm:left-0'
            }`}
          >
            <div className="space-y-0.5">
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
                    className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                      selected
                        ? 'bg-[#e2b96f]/[0.12] text-zinc-950 dark:bg-[#e2b96f]/[0.11] dark:text-white'
                        : 'text-zinc-700 hover:bg-black/[0.04] hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/[0.05] dark:hover:text-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`w-5 shrink-0 font-mono text-[11px] font-semibold ${
                          selected
                            ? 'text-[#a6772e] dark:text-[#e2b96f]'
                            : 'text-zinc-400 dark:text-zinc-500'
                        }`}
                      >
                        {phase.roman}
                      </span>
                      <span className="truncate font-display text-xs font-medium tracking-tight">
                        {phase.codename}
                      </span>
                    </div>

                    {isLive ? (
                      <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                        {liveCount}/20
                      </span>
                    ) : (
                      <span className="shrink-0 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                        Soon
                      </span>
                    )}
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
