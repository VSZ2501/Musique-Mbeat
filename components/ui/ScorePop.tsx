'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform, animate, AnimatePresence } from 'framer-motion';

interface Props {
  value: number;
  /** Valeur de départ pour animer un compteur (sinon affichage statique). */
  from?: number;
  className?: string;
}

/** Nombre qui s'anime de `from` vers `value` en comptant, avec un badge +N/-N flottant. */
export function ScorePop({ value, from, className = '' }: Props) {
  const mv = useMotionValue(from ?? value);
  const rounded = useTransform(mv, (v) => Math.round(v));
  const [display, setDisplay] = useState(from ?? value);
  const [delta, setDelta] = useState<number | null>(null);
  const [prev, setPrev] = useState(from ?? value);

  useEffect(() => {
    if (value === prev) return;
    const diff = value - prev;
    setDelta(diff);
    const controls = animate(mv, value, { duration: 0.6, ease: [0.2, 1, 0.3, 1] });
    const unsub = rounded.on('change', (v) => setDisplay(v));
    const t = setTimeout(() => setDelta(null), 1100);
    setPrev(value);
    return () => {
      controls.stop();
      unsub();
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span className={`relative inline-block ${className}`}>
      {display}
      <AnimatePresence>
        {delta !== null && (
          <motion.span
            key={`${value}-${delta}`}
            initial={{ opacity: 0, y: 4, scale: 0.8 }}
            animate={{ opacity: 1, y: -18, scale: 1 }}
            exit={{ opacity: 0, y: -28 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className={`pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap text-xs font-bold ${
              delta > 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {delta > 0 ? `+${delta}` : delta}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
