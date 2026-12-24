import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Theme } from '../hooks/useTheme';

interface SeasonalSnowProps {
  active: boolean;
  theme: Theme;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  alpha: number;
  crystal: boolean;
  angle: number;
  spin: number;
  layer: 0 | 1 | 2;
}

function drawCrystalFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  angle: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.75, r * 0.18);
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * r, sin * r);
    ctx.stroke();

    // Delicate side branches on larger crystal flakes
    if (r >= 4) {
      const bx = cos * r * 0.6;
      const by = sin * r * 0.6;
      const br = r * 0.28;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a + 0.65) * br, by + Math.sin(a + 0.65) * br);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a - 0.65) * br, by + Math.sin(a - 0.65) * br);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function SnowCanvas({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<Theme>(theme);
  themeRef.current = theme;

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

    const mouse = { x: -9999, y: -9999, vx: 0, lastX: -9999 };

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

    const count = Math.min(Math.max(Math.floor((width * height) / 14500), 85), 118);
    const flakes: Snowflake[] = Array.from({ length: count }, (_, idx) => {
      const layer = (idx % 3) as 0 | 1 | 2;
      const isCrystal = idx % 5 === 0 && layer > 0;
      const baseRadius =
        layer === 0
          ? 1.1 + Math.random() * 1
          : layer === 1
            ? 2.1 + Math.random() * 1.4
            : 3.1 + Math.random() * 1.9;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isCrystal ? baseRadius * 1.35 : baseRadius,
        speedY:
          layer === 0
            ? 0.38 + Math.random() * 0.28
            : layer === 1
              ? 0.72 + Math.random() * 0.42
              : 1.1 + Math.random() * 0.55,
        driftAmp: 0.25 + layer * 0.22 + Math.random() * 0.25,
        driftFreq: 0.0065 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        alpha:
          layer === 0
            ? 0.22 + Math.random() * 0.16
            : layer === 1
              ? 0.34 + Math.random() * 0.2
              : 0.44 + Math.random() * 0.18,
        crystal: isCrystal,
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.012,
        layer,
      };
    });

    const handleMove = (e: MouseEvent) => {
      if (mouse.lastX !== -9999) {
        mouse.vx = Math.max(-4, Math.min(4, (e.clientX - mouse.lastX) * 0.06));
      }
      mouse.lastX = e.clientX;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
      mouse.lastX = -9999;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mouseleave', handleLeave);

    let tick = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      tick += 1;
      mouse.vx *= 0.94;

      const isLight = themeRef.current === 'light';

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const sway = Math.sin(tick * f.driftFreq + f.phase) * f.driftAmp;

        // Gentle breeze around cursor
        let breeze = mouse.vx * (f.layer + 1) * 0.14;
        const dx = f.x - mouse.x;
        const dy = f.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 0.1) {
          breeze += (dx / dist) * ((140 - dist) / 140) * 0.65;
        }

        f.x += sway + breeze;
        f.y += f.speedY;
        f.angle += f.spin;

        if (f.y > height + 16) {
          f.y = -14;
          f.x = Math.random() * width;
        }
        if (f.x > width + 16) f.x = -14;
        if (f.x < -16) f.x = width + 14;

        const rgb = isLight ? '100, 116, 139' : '244, 248, 255';
        const alpha = isLight ? f.alpha * 0.8 : f.alpha;

        if (f.crystal) {
          drawCrystalFlake(ctx, f.x, f.y, f.radius, f.angle, `rgba(${rgb}, ${alpha})`);
        } else {
          // Soft bokeh snowflake
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
          grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
          grad.addColorStop(0.65, `rgba(${rgb}, ${alpha * 0.55})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }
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

  return <canvas ref={canvasRef} className="h-full w-full" />;
}

export function SeasonalSnow({ active, theme }: SeasonalSnowProps) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="winter-snow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
        >
          <SnowCanvas theme={theme} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
