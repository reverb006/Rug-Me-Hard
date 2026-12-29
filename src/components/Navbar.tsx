import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Coffee, Github, Moon, Sun, Trophy } from 'lucide-react';
import { siteConfig } from '../config/site';
import type { Theme } from '../hooks/useTheme';
import { BrandMark } from './BrandMark';
import { PhaseSelector } from './PhaseSelector';

interface NavbarProps {
  liveCount: number;
  totalCount: number;
  solvedCount: number;
  playerCount: number;
  activePhaseId: number;
  liveCountByPhase: Record<number, number>;
  onSelectPhase: (phaseId: number) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenLeaderboard: () => void;
  onOpenSupport: () => void;
  isWinterSeason: boolean;
}

export function Navbar({
  liveCount,
  totalCount,
  solvedCount,
  playerCount,
  activePhaseId,
  liveCountByPhase,
  onSelectPhase,
  theme,
  onToggleTheme,
  onOpenLeaderboard,
  onOpenSupport,
  isWinterSeason,
}: NavbarProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 240, damping: 32, restDelta: 0.001 });
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Razor-thin platinum-champagne scroll progress bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 right-0 left-0 z-50 h-[1.5px] origin-left bg-gradient-to-r from-zinc-500 via-[#e2b96f] to-zinc-100"
      />

      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-black/[0.07] bg-[#fafafa]/85 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#09090b]/82'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <motion.nav
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6"
        >
          {/* Minimal Brand Mark + Top Phase Selector */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <a href="#" className="group inline-flex items-center gap-2.5">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-black/[0.03] text-zinc-900 transition-all duration-300 group-hover:scale-105 group-hover:border-[#a6772e]/50 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100 dark:group-hover:border-[#e2b96f]/50">
                <BrandMark className="h-5 w-5" />
                {/* Playful tiny Santa hat perched on the ETH logo during December */}
                {isWinterSeason && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2.5 -right-2 h-4.5 w-4.5 rotate-12 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
                  >
                    <path d="M4 16 C6 8 13 5 19 8 C15 9 14 12 15 16 Z" fill="#dc2626" />
                    <rect x="3" y="15" width="13.5" height="3.2" rx="1.6" fill="#fafafa" />
                    <circle cx="19.5" cy="8.5" r="2.2" fill="#fafafa" />
                  </svg>
                )}
              </div>
              <span className="hidden font-display text-sm font-bold tracking-[0.08em] text-zinc-900 sm:inline sm:text-base dark:text-zinc-100">
                RUG ME <span className="text-[#a6772e] dark:text-[#e2b96f]">HARD</span>
              </span>
            </a>

            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-black/10 sm:inline-block dark:bg-white/12"
            />

            <PhaseSelector
              activePhaseId={activePhaseId}
              liveCountByPhase={liveCountByPhase}
              onSelectPhase={onSelectPhase}
              variant="navbar"
              align="left"
            />
          </div>

          {/* Right Status, Theme Toggle & Repo Link */}
          <div className="flex items-center gap-2.5">
            <div className="mr-0.5 hidden items-center gap-2 font-mono text-xs text-zinc-500 sm:flex dark:text-zinc-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-emerald-400" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              </span>
              <span>
                <span className="font-medium text-zinc-900 dark:text-zinc-200">{liveCount}</span>/{totalCount} live
              </span>
              {solvedCount > 0 && (
                <>
                  <span className="text-zinc-300 dark:text-zinc-700">/</span>
                  <span className="text-[#a6772e] dark:text-[#e2b96f]">{solvedCount} solved</span>
                </>
              )}
            </div>

            {/* Leaderboard Trigger */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onOpenLeaderboard}
              aria-label="Open Hall of Ruggers leaderboard"
              title="Hall of Ruggers Leaderboard"
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-black/[0.03] px-2.5 py-1.5 font-mono text-xs font-medium text-zinc-800 transition-all hover:border-[#a6772e]/50 hover:bg-[#e2b96f]/10 hover:text-zinc-950 sm:px-3 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-[#e2b96f]/45 dark:hover:bg-[#e2b96f]/10 dark:hover:text-[#e2b96f]"
            >
              <Trophy className="h-3.5 w-3.5 text-[#a6772e] dark:text-[#e2b96f]" />
              <span className="hidden sm:inline">Leaderboard</span>
              {playerCount > 0 && (
                <span className="hidden rounded bg-black/[0.06] px-1 py-0.2 text-[10px] text-zinc-600 md:inline dark:bg-white/[0.08] dark:text-zinc-300">
                  {playerCount}
                </span>
              )}
            </motion.button>

            {/* Support / Buy Me a Coffee Trigger */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onOpenSupport}
              aria-label="Support Rug Me Hard with crypto"
              title="Buy me a coffee (Crypto)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-black/[0.03] px-2.5 py-1.5 font-mono text-xs font-medium text-zinc-800 transition-all hover:border-[#a6772e]/50 hover:bg-[#e2b96f]/10 hover:text-zinc-950 md:px-3 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-[#e2b96f]/45 dark:hover:bg-[#e2b96f]/10 dark:hover:text-[#e2b96f]"
            >
              <Coffee className="h-3.5 w-3.5 text-[#a6772e] dark:text-[#e2b96f]" />
              <span className="hidden md:inline">Support</span>
            </motion.button>

            {/* Animated Dark / Light Toggle */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-black/[0.03] text-zinc-700 transition-all hover:border-black/25 hover:bg-black/[0.06] hover:text-zinc-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-[#e2b96f]/45 dark:hover:bg-white/[0.08] dark:hover:text-[#e2b96f]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -65, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 65, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center justify-center"
                  >
                    <Sun className="h-3.5 w-3.5" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 65, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: -65, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center justify-center"
                  >
                    <Moon className="h-3.5 w-3.5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <a
              href={siteConfig.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="shimmer-effect inline-flex items-center gap-2 rounded-lg border border-black/10 bg-black/[0.03] px-3 py-1.5 font-mono text-xs font-medium text-zinc-800 transition-all hover:border-black/25 hover:bg-black/[0.06] hover:text-zinc-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/25 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
          </div>
        </motion.nav>
      </header>
    </>
  );
}
