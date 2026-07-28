import { useEffect, useRef, useState } from 'react';

const DURATION = 700;

// Smoothly tweens a numeric value whenever it changes, for a polished
// "ticker" feel on the portfolio total. Falls back instantly for the
// first render and for very small deltas.
export function useAnimatedNumber(target: number): number {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);
  const startRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = fromRef.current;
    const delta = target - from;
    if (Math.abs(delta) < 0.005) {
      setDisplay(target);
      fromRef.current = target;
      return;
    }
    startRef.current = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - startRef.current) / DURATION);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setDisplay(from + delta * eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      fromRef.current = target; // avoid jumps if interrupted
    };
  }, [target]);

  return display;
}
