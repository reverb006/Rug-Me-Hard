import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import type { Theme } from '../hooks/useTheme';

interface AmbientBackgroundProps {
  theme: Theme;
}

interface EthShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  alpha: number;
  goldTint: boolean;
}

function drawEthShard(
  ctx: CanvasRenderingContext2D,
  shard: EthShard,
  isLight: boolean
) {
  ctx.save();
  ctx.translate(shard.x, shard.y);
  ctx.rotate(shard.angle);

  const s = shard.size;
  const silverRgb = isLight ? '24, 24, 27' : '228, 228, 231';
  const mutedRgb = isLight ? '82, 82, 91' : '161, 161, 170';
  const goldRgb = isLight ? '166, 119, 46' : '226, 185, 111';
  const a = shard.alpha * (isLight ? 1.35 : 1);

  // Upper-left ETH facet
  ctx.beginPath();
  ctx.moveTo(-s * 0.06, -s);
  ctx.lineTo(-s * 0.68, 0.02 * s);
  ctx.lineTo(-s * 0.06, -0.24 * s);
  ctx.closePath();
  ctx.fillStyle = `rgba(${shard.goldTint ? goldRgb : silverRgb}, ${a * 0.7})`;
  ctx.fill();

  // Upper-right ETH facet
  ctx.beginPath();
  ctx.moveTo(s * 0.08, -s * 0.9);
  ctx.lineTo(s * 0.68, 0.08 * s);
  ctx.lineTo(s * 0.08, -0.18 * s);
  ctx.closePath();
  ctx.fillStyle = `rgba(${mutedRgb}, ${a * 0.55})`;
  ctx.fill();

  // Lower-left ETH chevron
  ctx.beginPath();
  ctx.moveTo(-s * 0.06, s * 0.96);
  ctx.lineTo(-s * 0.65, 0.16 * s);
  ctx.lineTo(-s * 0.06, 0.42 * s);
  ctx.closePath();
  ctx.fillStyle = `rgba(${silverRgb}, ${a * 0.48})`;
  ctx.fill();

  // Lower-right ETH chevron
  ctx.beginPath();
  ctx.moveTo(s * 0.08, s * 1.02);
  ctx.lineTo(s * 0.65, 0.22 * s);
  ctx.lineTo(s * 0.08, 0.48 * s);
  ctx.closePath();
  ctx.fillStyle = `rgba(${mutedRgb}, ${a * 0.42})`;
  ctx.fill();

  // Diagonal champagne-gold exploit slash
  ctx.beginPath();
  ctx.moveTo(-s * 0.85, s * 0.48);
  ctx.lineTo(s * 0.85, -s * 0.48);
  ctx.strokeStyle = `rgba(${goldRgb}, ${Math.min(a * 1.45, 0.8)})`;
  ctx.lineWidth = Math.max(1.15, s * 0.11);
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();
}

export function AmbientBackground({ theme }: AmbientBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<Theme>(theme);
  themeRef.current = theme;

  // Smooth spring parallax for centerpiece logo watermark
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 45, damping: 24 });
  const parallaxY = useSpring(rawY, { stiffness: 45, damping: 24 });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleParallax = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      rawX.set(nx * -34);
      rawY.set(ny * -24);
    };

    window.addEventListener('mousemove', handleParallax, { passive: true });
    return () => window.removeEventListener('mousemove', handleParallax);
  }, [rawX, rawY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = Math.min(Math.max(Math.floor((width * height) / 48000), 22), 34);
    const cols = Math.ceil(Math.sqrt(count * (width / Math.max(height, 1))));
    const rows = Math.ceil(count / cols);
    const cellW = width / cols;
    const cellH = height / rows;

    const shards: EthShard[] = Array.from({ length: count }, (_, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      return {
        x: (col + 0.15 + Math.random() * 0.7) * cellW,
        y: (row + 0.15 + Math.random() * 0.7) * cellH,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        size: Math.random() * 10 + 9,
        angle: (Math.random() - 0.5) * 0.9,
        spin: (Math.random() - 0.5) * 0.004,
        alpha: Math.random() * 0.08 + 0.09,
        goldTint: idx % 3 === 0,
      };
    });

    const handleMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mouseleave', handleLeave);

    const mouseRadius = 185;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const isLight = themeRef.current === 'light';

      for (let i = 0; i < shards.length; i++) {
        const shard = shards[i];

        const mdx = shard.x - mouse.x;
        const mdy = shard.y - mouse.y;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist < mouseRadius && mDist > 0.1) {
          const force = ((mouseRadius - mDist) / mouseRadius) * 0.036;
          shard.vx += (mdx / mDist) * force;
          shard.vy += (mdy / mDist) * force;
        }

        shard.vx *= 0.992;
        shard.vy *= 0.992;

        if (Math.abs(shard.vx) < 0.07) shard.vx += (Math.random() - 0.5) * 0.02;
        if (Math.abs(shard.vy) < 0.07) shard.vy += (Math.random() - 0.5) * 0.02;

        shard.x += shard.vx;
        shard.y += shard.vy;
        shard.angle += shard.spin;

        if (shard.x < -36) shard.x = width + 36;
        if (shard.x > width + 36) shard.x = -36;
        if (shard.y < -36) shard.y = height + 36;
        if (shard.y > height + 36) shard.y = -36;

        drawEthShard(ctx, shard, isLight);
      }

      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  const isDark = theme === 'dark';

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="cyber-grid absolute inset-0 opacity-75 dark:opacity-60" />

      {/* Ultra-restrained studio top light sheen (zero neon blobs) */}
      <div
        className="absolute inset-x-0 -top-40 mx-auto h-[520px] max-w-4xl rounded-full blur-[160px]"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at center, rgba(226,185,111,0.065) 0%, rgba(255,255,255,0.025) 45%, transparent 75%)'
            : 'radial-gradient(ellipse at center, rgba(166,119,46,0.07) 0%, transparent 70%)',
        }}
      />

      {/* Dead-Center Giant Animated Slashed-ETH Watermark Emblem */}
      <motion.div
        style={{ x: parallaxX, y: parallaxY }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <motion.div
          animate={{
            scale: [1, 1.028, 1],
            opacity: isDark ? [0.14, 0.19, 0.14] : [0.16, 0.22, 0.16],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex h-[520px] w-[520px] items-center justify-center sm:h-[780px] sm:w-[780px]"
        >
          {/* Outer slow-rotating dashed architectural rings */}
          <motion.svg
            viewBox="0 0 600 600"
            animate={{ rotate: 360 }}
            transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 h-full w-full"
          >
            <circle
              cx="300"
              cy="300"
              r="272"
              fill="none"
              stroke={isDark ? 'rgba(226,185,111,0.34)' : 'rgba(166,119,46,0.45)'}
              strokeWidth="1.15"
              strokeDasharray="6 14"
            />
            <circle
              cx="300"
              cy="300"
              r="234"
              fill="none"
              stroke={isDark ? 'rgba(255,255,255,0.18)' : 'rgba(24,24,27,0.28)'}
              strokeWidth="1"
              strokeDasharray="2 16"
            />
          </motion.svg>

          {/* Inner counter-rotating orbital arc ring */}
          <motion.svg
            viewBox="0 0 600 600"
            animate={{ rotate: -360 }}
            transition={{ duration: 64, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 h-full w-full"
          >
            <circle
              cx="300"
              cy="300"
              r="190"
              fill="none"
              stroke={isDark ? 'rgba(255,255,255,0.14)' : 'rgba(24,24,27,0.25)'}
              strokeWidth="1.1"
              strokeDasharray="52 92"
            />
          </motion.svg>

          {/* Giant Platinum & Champagne-Gold Fractured ETH Emblem */}
          <svg
            viewBox="0 0 320 320"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-[66%] w-[66%]"
          >
            <defs>
              <linearGradient id="bg-eth-slash" x1="40" y1="280" x2="280" y2="40" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDark ? '#b8893e' : '#8a5f1d'} />
                <stop offset="50%" stopColor={isDark ? '#e2b96f' : '#a6772e'} />
                <stop offset="100%" stopColor={isDark ? '#f7e9cb' : '#d4a359'} />
              </linearGradient>
              <filter id="bg-slash-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <motion.g
              animate={{ x: [-2, 0, -2], y: [-2, 0, -2] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M148 30L64 158L148 122V30Z"
                fill={isDark ? 'rgba(250,250,250,0.3)' : 'rgba(24,24,27,0.48)'}
                stroke={isDark ? 'rgba(255,255,255,0.38)' : 'rgba(24,24,27,0.58)'}
                strokeWidth="1.3"
              />
              <path
                d="M148 212L70 177L148 286V212Z"
                fill={isDark ? 'rgba(228,228,231,0.2)' : 'rgba(39,39,42,0.34)'}
                stroke={isDark ? 'rgba(255,255,255,0.26)' : 'rgba(24,24,27,0.45)'}
                strokeWidth="1.3"
              />
            </motion.g>

            <motion.g
              animate={{ x: [2, 0, 2], y: [2, 0, 2] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M170 42L252 166L170 132V42Z"
                fill={isDark ? 'rgba(226,185,111,0.28)' : 'rgba(166,119,46,0.45)'}
                stroke={isDark ? 'rgba(226,185,111,0.52)' : 'rgba(166,119,46,0.65)'}
                strokeWidth="1.3"
              />
              <path
                d="M170 218L248 184L170 292V218Z"
                fill={isDark ? 'rgba(161,161,170,0.2)' : 'rgba(82,82,91,0.34)'}
                stroke={isDark ? 'rgba(226,185,111,0.42)' : 'rgba(166,119,46,0.55)'}
                strokeWidth="1.3"
              />
            </motion.g>

            {/* Base diagonal exploit slash */}
            <path
              d="M44 238L276 82"
              stroke="url(#bg-eth-slash)"
              strokeWidth="3"
              strokeLinecap="round"
              opacity={isDark ? '0.7' : '0.88'}
            />

            {/* Animated traveling sheen pulse along the exploit slash */}
            <motion.path
              d="M44 238L276 82"
              stroke="url(#bg-eth-slash)"
              strokeWidth="4.8"
              strokeLinecap="round"
              filter="url(#bg-slash-glow)"
              strokeDasharray="68 260"
              animate={{ strokeDashoffset: [328, -328] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.5 }}
            />
          </svg>
        </motion.div>
      </motion.div>

      {/* Floating Mini Slashed-ETH Logos Across Full Background */}
      <canvas ref={canvasRef} className="absolute inset-0 opacity-100" />

      <div className="noise-overlay absolute inset-0 opacity-50 dark:opacity-80" />

      {/* Subtle matte vignette */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 50%, transparent 25%, rgba(9,9,11,0.52) 85%, rgba(9,9,11,0.88) 100%)'
            : 'radial-gradient(circle at 50% 50%, transparent 30%, rgba(250,250,250,0.34) 86%, rgba(250,250,250,0.68) 100%)',
        }}
      />
    </div>
  );
}
