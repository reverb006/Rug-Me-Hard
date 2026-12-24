import { useCallback, useEffect, useRef, useState } from 'react';

const GLYPHS = '0123456789ABCDEF#$%*@!&?';

interface TextScrambleProps {
  text: string;
  className?: string;
  triggerOnHover?: boolean;
  durationMs?: number;
}

export function TextScramble({
  text,
  className = '',
  triggerOnHover = true,
  durationMs = 850,
}: TextScrambleProps) {
  const [display, setDisplay] = useState(text);
  const frameRef = useRef<number | null>(null);

  const scramble = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(text);
      return;
    }

    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
    }

    const start = performance.now();
    const chars = text.split('');

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      const lockedCount = Math.floor(progress * chars.length);

      const next = chars
        .map((char, idx) => {
          if (char === ' ') return ' ';
          if (idx < lockedCount) return char;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');

      setDisplay(next);

      if (progress < 1) {
        frameRef.current = window.requestAnimationFrame(step);
      } else {
        setDisplay(text);
        frameRef.current = null;
      }
    };

    frameRef.current = window.requestAnimationFrame(step);
  }, [text, durationMs]);

  useEffect(() => {
    scramble();
    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, [scramble]);

  return (
    <span
      className={className}
      onMouseEnter={triggerOnHover ? scramble : undefined}
    >
      {display}
    </span>
  );
}
