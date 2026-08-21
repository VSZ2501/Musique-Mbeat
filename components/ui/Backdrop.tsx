'use client';

import { motion, useReducedMotion } from 'framer-motion';

/**
 * Ambiance de fond : deux halos très flous qui dérivent lentement + une grille
 * discrète. Volontairement lent (20–30 s par cycle) et peu contrasté : cela doit
 * se percevoir comme une atmosphère, jamais comme une animation qui attire l'œil.
 * Se fige automatiquement si l'utilisateur a demandé à réduire les animations.
 */
export function Backdrop() {
  const reduce = useReducedMotion();

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[var(--bg)]" />

      <motion.div
        className="absolute -left-32 -top-32 h-[70vmin] w-[70vmin] rounded-full opacity-[0.13] blur-[90px]"
        style={{ background: 'var(--accent)' }}
        animate={reduce ? {} : { x: [0, 60, -20, 0], y: [0, 40, 70, 0] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="absolute -bottom-40 -right-24 h-[60vmin] w-[60vmin] rounded-full opacity-[0.10] blur-[100px]"
        style={{ background: 'var(--accent-2)' }}
        animate={reduce ? {} : { x: [0, -50, 25, 0], y: [0, -35, -60, 0] }}
        transition={{ duration: 34, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
          backgroundSize: '58px 58px',
          maskImage: 'radial-gradient(ellipse at 50% 40%, black 20%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 40%, black 20%, transparent 78%)',
        }}
      />
    </div>
  );
}
