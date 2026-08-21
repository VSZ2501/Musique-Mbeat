'use client';

import { motion, type HTMLMotionProps } from 'framer-motion';

interface Props extends HTMLMotionProps<'div'> {
  glow?: boolean;
}

/** Carte de base du design system : entrée fondu + léger slide-up, variante glow pour les moments importants. */
export function Card({ glow = false, className = '', children, ...rest }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.2, 1, 0.3, 1] }}
      className={`rounded-2xl border p-5 backdrop-blur-sm ${
        glow
          ? 'border-[var(--accent)]/40 bg-[var(--accent-10)] shadow-[0_0_40px_-16px_var(--accent-glow)]'
          : 'border-white/10 bg-white/5'
      } ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
