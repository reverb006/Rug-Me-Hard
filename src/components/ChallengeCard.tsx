import { useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, FileCode2, Lock } from 'lucide-react';
import type { Challenge, Difficulty } from '../types/challenge';

interface ChallengeCardProps {
  challenge: Challenge;
  solved: boolean;
  index: number;
  onSelect: (challenge: Challenge) => void;
}

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Easy: 'text-emerald-700 border-emerald-600/25 bg-emerald-500/[0.08] dark:text-emerald-300 dark:border-emerald-400/20 dark:bg-emerald-400/[0.08]',
  Medium: 'text-[#9a6b24] border-[#b8893e]/30 bg-[#e2b96f]/[0.14] dark:text-[#e2b96f] dark:border-[#e2b96f]/25 dark:bg-[#e2b96f]/[0.09]',
  Hard: 'text-amber-800 border-amber-700/30 bg-amber-600/10 dark:text-amber-300 dark:border-amber-400/25 dark:bg-amber-400/[0.08]',
  Insane: 'text-red-700 border-red-600/30 bg-red-500/10 dark:text-red-300 dark:border-red-400/25 dark:bg-red-400/[0.09]',
};

const LOCKED_DIFFICULTY_STYLE =
  'text-zinc-500 border-black/10 bg-transparent dark:text-zinc-500 dark:border-white/10 dark:bg-transparent';

export function ChallengeCard({ challenge, solved, index, onSelect }: ChallengeCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 260, damping: 24 });

  const isLive = challenge.status === 'live';

  const spotlightColor = solved
    ? 'rgba(52, 211, 153, 0.11)'
    : 'rgba(226, 185, 111, 0.11)';

  const spotlightBg = useMotionTemplate`radial-gradient(240px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isLive) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    rotateXRaw.set(((centerY - y) / centerY) * 4.5);
    rotateYRaw.set(((x - centerX) / centerX) * 4.5);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rotateXRaw.set(0);
    rotateYRaw.set(0);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.03, 0.35), ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 900 }}
    >
      <motion.div
        ref={cardRef}
        style={isLive ? { rotateX, rotateY, transformStyle: 'preserve-3d' } : undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => {
          if (isLive) onSelect(challenge);
        }}
        role={isLive ? 'button' : undefined}
        tabIndex={isLive ? 0 : undefined}
        onKeyDown={(e) => {
          if (isLive && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onSelect(challenge);
          }
        }}
        className={`group relative flex min-h-[164px] flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-300 ${
          isLive
            ? 'border-beam glass-panel-strong cursor-pointer hover:border-black/20 hover:shadow-[0_16px_40px_rgba(9,9,11,0.09)] dark:hover:border-white/20 dark:hover:shadow-[0_16px_48px_rgba(0,0,0,0.65)]'
            : 'locked-stripes cursor-not-allowed border border-dashed border-black/20 bg-black/[0.02] dark:border-white/15 dark:bg-white/[0.015]'
        }`}
      >
        {/* Cursor-tracking metallic sheen spotlight (Live cards only) */}
        {isLive && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlightBg }}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
              hovered ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Subtle oversized padlock watermark on upcoming cards */}
        {!isLive && (
          <Lock
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 -bottom-3 h-24 w-24 -rotate-12 text-zinc-900/[0.055] dark:text-white/[0.045]"
          />
        )}

        {/* Top Row: #NN + Difficulty + Status */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-zinc-400 dark:text-zinc-500">
            #{challenge.id}
          </span>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                isLive ? DIFFICULTY_STYLES[challenge.difficulty] : LOCKED_DIFFICULTY_STYLE
              }`}
            >
              {challenge.difficulty}
            </span>

            {isLive ? (
              solved ? (
                <CheckCircle2
                  className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  aria-label="Solved"
                />
              ) : (
                <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)] dark:bg-emerald-400 dark:shadow-[0_0_8px_rgba(52,211,153,0.65)]" />
              )
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-black/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-500 dark:border-white/15 dark:text-zinc-500">
                <Lock className="h-2.5 w-2.5" />
                LOCKED
              </span>
            )}
          </div>
        </div>

        {/* Middle: Crisp Title */}
        <div className="relative z-10 my-3">
          <h3
            className={`font-display text-xl font-bold tracking-tight transition-colors sm:text-2xl ${
              isLive
                ? 'text-zinc-900 group-hover:text-zinc-950 dark:text-zinc-100 dark:group-hover:text-white'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {challenge.title}
          </h3>
        </div>

        {/* Bottom Row: Contract tag or Coming soon */}
        <div
          className={`relative z-10 flex items-center justify-between gap-2 pt-3 font-mono text-[11px] ${
            isLive
              ? 'border-t border-black/[0.06] dark:border-white/[0.06]'
              : 'border-t border-dashed border-black/12 dark:border-white/10'
          }`}
        >
          {isLive ? (
            <>
              <span className="inline-flex items-center gap-1.5 truncate text-zinc-500 dark:text-zinc-400">
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[#a6772e] dark:text-[#e2b96f]/85" />
                <span className="truncate">
                  {challenge.contracts.length === 1
                    ? '1 contract'
                    : `${challenge.contracts.length} contracts`}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-zinc-700 transition-all group-hover:text-[#a6772e] dark:text-zinc-300 dark:group-hover:text-[#e2b96f]">
                Open
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </>
          ) : (
            <>
              <span className="tracking-wider text-zinc-400 dark:text-zinc-600">[ UNDEPLOYED ]</span>
              <span className="shrink-0 text-[10px] font-medium tracking-widest text-zinc-500 uppercase dark:text-zinc-500">
                Coming soon
              </span>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
