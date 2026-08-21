'use client';

import { motion } from 'framer-motion';

interface Props {
  /** 1 = temps plein restant, 0 = expiré. */
  progress: number;
  label: string;
  urgent?: boolean;
  size?: number;
}

/** Anneau de temps animé, remplace la barre linéaire. Purement visuel : ne possède aucune logique de temps. */
export function TimerRing({ progress, label, urgent = false, size = 88 }: Props) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={7} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={urgent ? '#f87171' : 'var(--accent)'}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={c}
          animate={{ strokeDashoffset: c * (1 - clamped) }}
          transition={{ duration: 0.2, ease: 'linear' }}
        />
      </svg>
      <motion.span
        animate={urgent ? { scale: [1, 1.15, 1] } : { scale: 1 }}
        transition={urgent ? { duration: 0.6, repeat: Infinity } : {}}
        className={`absolute font-mono font-bold tabular-nums ${urgent ? 'text-red-400' : 'text-white'}`}
        style={{ fontSize: size * 0.26 }}
      >
        {label}
      </motion.span>
    </div>
  );
}
