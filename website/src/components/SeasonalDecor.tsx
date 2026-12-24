import { motion } from 'framer-motion';
import type { Theme } from '../hooks/useTheme';

interface SeasonalDecorProps {
  active: boolean;
  theme: Theme;
}

interface FairyDrop {
  leftPct: number;
  dropPx: number;
  tone: 'champagne' | 'ivory' | 'pearl';
  delay: number;
  duration: number;
  hideOnMobile?: boolean;
}

// Delicate, undulating warm fairy-light droplets suspended beneath the header edge
const FAIRY_DROPS: FairyDrop[] = [
  { leftPct: 3, dropPx: 8, tone: 'champagne', delay: 0.0, duration: 3.4 },
  { leftPct: 8.5, dropPx: 18, tone: 'ivory', delay: 0.9, duration: 3.1, hideOnMobile: true },
  { leftPct: 14, dropPx: 11, tone: 'pearl', delay: 1.6, duration: 3.8 },
  { leftPct: 20, dropPx: 22, tone: 'champagne', delay: 0.4, duration: 3.2, hideOnMobile: true },
  { leftPct: 26, dropPx: 10, tone: 'ivory', delay: 1.9, duration: 3.5 },
  { leftPct: 32.5, dropPx: 17, tone: 'champagne', delay: 1.1, duration: 2.9, hideOnMobile: true },
  { leftPct: 39, dropPx: 9, tone: 'pearl', delay: 2.3, duration: 3.6 },
  { leftPct: 45.5, dropPx: 20, tone: 'ivory', delay: 0.6, duration: 3.0, hideOnMobile: true },
  { leftPct: 52, dropPx: 12, tone: 'champagne', delay: 1.4, duration: 3.3 },
  { leftPct: 58.5, dropPx: 21, tone: 'pearl', delay: 0.2, duration: 3.7, hideOnMobile: true },
  { leftPct: 65, dropPx: 10, tone: 'ivory', delay: 1.8, duration: 3.1 },
  { leftPct: 71.5, dropPx: 18, tone: 'champagne', delay: 0.8, duration: 3.4, hideOnMobile: true },
  { leftPct: 78, dropPx: 11, tone: 'ivory', delay: 2.1, duration: 2.9 },
  { leftPct: 84.5, dropPx: 20, tone: 'champagne', delay: 0.5, duration: 3.5, hideOnMobile: true },
  { leftPct: 90.5, dropPx: 12, tone: 'pearl', delay: 1.5, duration: 3.2 },
  { leftPct: 96.5, dropPx: 9, tone: 'champagne', delay: 0.7, duration: 3.6 },
];

function getToneStyles(tone: FairyDrop['tone'], isDark: boolean) {
  if (tone === 'champagne') {
    return {
      core: isDark ? '#f5d58c' : '#c99235',
      halo: isDark ? 'rgba(226, 185, 111, 0.75)' : 'rgba(201, 146, 53, 0.45)',
    };
  }
  if (tone === 'ivory') {
    return {
      core: isDark ? '#fff7e6' : '#e0b05c',
      halo: isDark ? 'rgba(255, 245, 220, 0.7)' : 'rgba(224, 176, 92, 0.4)',
    };
  }
  return {
    core: isDark ? '#e0f2fe' : '#64748b',
    halo: isDark ? 'rgba(186, 230, 253, 0.65)' : 'rgba(100, 116, 139, 0.35)',
  };
}

export function SeasonalDecor({ active, theme }: SeasonalDecorProps) {
  if (!active) return null;

  const isDark = theme === 'dark';
  const wireColor = isDark ? 'rgba(255,255,255,0.13)' : 'rgba(24,24,27,0.14)';
  const threadColor = isDark ? 'rgba(226,185,111,0.22)' : 'rgba(166,119,46,0.28)';
  const pineStroke = isDark ? 'rgba(52,211,153,0.22)' : 'rgba(5,150,105,0.24)';
  const goldStroke = isDark ? 'rgba(226,185,111,0.34)' : 'rgba(166,119,46,0.38)';
  const rubyFill = isDark ? 'rgba(225,29,72,0.45)' : 'rgba(190,18,60,0.45)';

  return (
    <>
      {/* Scroll-persistent Warm Champagne Fairy-Light Curtain draped cleanly beneath Navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-[64px] right-0 left-0 z-40 h-9 overflow-visible"
      >
        {/* Ultra-thin draped wire */}
        <svg
          viewBox="0 0 1440 24"
          preserveAspectRatio="none"
          className="absolute top-0 right-0 left-0 h-5 w-full"
        >
          <path
            d="M0,1 Q180,18 360,3 Q540,18 720,3 Q900,18 1080,3 Q1260,18 1440,1"
            fill="none"
            stroke={wireColor}
            strokeWidth="1"
          />
        </svg>

        {/* Crisp undistorted jewel-like teardrop fairy lights */}
        {FAIRY_DROPS.map((drop, idx) => {
          const palette = getToneStyles(drop.tone, isDark);
          return (
            <motion.div
              key={idx}
              style={{ left: `${drop.leftPct}%` }}
              animate={{ rotate: [-2.2, 2.2, -2.2] }}
              transition={{
                duration: 4.5 + (idx % 3) * 0.9,
                delay: drop.delay * 0.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className={`absolute top-0 flex -translate-x-1/2 origin-top flex-col items-center ${
                drop.hideOnMobile ? 'hidden sm:flex' : 'flex'
              }`}
            >
              {/* Delicate filament thread */}
              <span
                style={{ height: `${drop.dropPx}px`, backgroundColor: threadColor }}
                className="w-[1px]"
              />
              {/* Tiny brass cap */}
              <span className="h-[3px] w-[4px] rounded-t-[1px] bg-zinc-500/70 dark:bg-zinc-400/60" />
              {/* Glowing teardrop bulb + radial bloom */}
              <div className="relative flex items-center justify-center">
                <motion.span
                  style={{ backgroundColor: palette.halo }}
                  animate={{ opacity: [0.22, 0.85, 0.22], scale: [0.8, 1.35, 0.8] }}
                  transition={{
                    duration: drop.duration,
                    delay: drop.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute h-4 w-4 rounded-full blur-[5px]"
                />
                <motion.span
                  style={{
                    backgroundColor: palette.core,
                    boxShadow: `0 0 8px ${palette.halo}`,
                  }}
                  animate={{ opacity: [0.55, 1, 0.55] }}
                  transition={{
                    duration: drop.duration,
                    delay: drop.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="relative h-[7px] w-[5px] rounded-b-full rounded-t-[2px]"
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Subtle Bottom Corner Evergreen & Ornament Filigree */}
      <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 220 180"
          fill="none"
          className="absolute -bottom-3 -left-3 hidden h-36 w-44 opacity-80 md:block"
        >
          <path d="M-8 176 Q65 135 148 118" stroke={pineStroke} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M-4 178 Q42 115 92 64" stroke={pineStroke} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M28 152 L44 128 M54 140 L72 118 M84 130 L102 108 M112 124 L132 106" stroke={pineStroke} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M32 154 L56 158 M62 142 L86 148 M92 132 L116 138" stroke={pineStroke} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M24 138 L14 114 M46 112 L34 88 M68 88 L56 66" stroke={pineStroke} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M30 132 L54 122 M52 106 L76 98 M72 84 L96 78" stroke={pineStroke} strokeWidth="1.1" strokeLinecap="round" />

          <motion.g
            animate={{ rotate: [-3, 3, -3] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '92px 64px' }}
          >
            <line x1="92" y1="64" x2="92" y2="86" stroke={goldStroke} strokeWidth="1" />
            <circle
              cx="92"
              cy="95"
              r="8.5"
              stroke={goldStroke}
              strokeWidth="1.2"
              fill={isDark ? 'rgba(226,185,111,0.12)' : 'rgba(166,119,46,0.12)'}
            />
            <circle cx="92" cy="95" r="2.2" fill={goldStroke} />
          </motion.g>

          <circle cx="56" cy="144" r="2.5" fill={rubyFill} />
          <circle cx="62" cy="148" r="2" fill={rubyFill} />
          <circle cx="118" cy="123" r="2.2" fill={rubyFill} />
        </svg>

        <svg
          viewBox="0 0 220 180"
          fill="none"
          className="absolute -right-3 -bottom-3 hidden h-36 w-44 -scale-x-100 opacity-80 md:block"
        >
          <path d="M-8 176 Q65 135 148 118" stroke={pineStroke} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M-4 178 Q42 115 92 64" stroke={pineStroke} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M28 152 L44 128 M54 140 L72 118 M84 130 L102 108 M112 124 L132 106" stroke={pineStroke} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M32 154 L56 158 M62 142 L86 148 M92 132 L116 138" stroke={pineStroke} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M24 138 L14 114 M46 112 L34 88 M68 88 L56 66" stroke={pineStroke} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M30 132 L54 122 M52 106 L76 98 M72 84 L96 78" stroke={pineStroke} strokeWidth="1.1" strokeLinecap="round" />

          <motion.g
            animate={{ rotate: [3, -3, 3] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '92px 64px' }}
          >
            <line x1="92" y1="64" x2="92" y2="85" stroke={goldStroke} strokeWidth="1" />
            <path
              d="M92 85 L94.8 92.2 L102 95 L94.8 97.8 L92 105 L89.2 97.8 L82 95 L89.2 92.2 Z"
              stroke={goldStroke}
              strokeWidth="1.1"
              fill={isDark ? 'rgba(226,185,111,0.18)' : 'rgba(166,119,46,0.18)'}
            />
          </motion.g>

          <circle cx="56" cy="144" r="2.5" fill={rubyFill} />
          <circle cx="62" cy="148" r="2" fill={rubyFill} />
        </svg>
      </div>
    </>
  );
}
