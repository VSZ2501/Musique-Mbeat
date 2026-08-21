'use client';

import { motion, type HTMLMotionProps } from 'framer-motion';
import { forwardRef } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type Size = 'sm' | 'md' | 'lg';

interface Props extends Omit<HTMLMotionProps<'button'>, 'ref'> {
  variant?: Variant;
  size?: Size;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-[var(--accent)] text-white shadow-[0_8px_24px_-8px_var(--accent-glow)] hover:brightness-110',
  secondary:
    'border border-[var(--accent)]/50 text-[var(--accent-2)] bg-[var(--accent-10)] hover:bg-[var(--accent-15)]',
  ghost: 'border border-white/15 text-zinc-200 hover:bg-white/10',
  danger: 'bg-red-600 text-white hover:bg-red-500',
  success: 'bg-emerald-600 text-white hover:bg-emerald-500',
};

const SIZES: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'py-3.5 text-base rounded-xl',
};

/**
 * Bouton de base du design system. Même API qu'un <button> natif
 * (onClick, disabled, type…) + variant/size. `whileTap`/`whileHover`
 * donnent le feedback tactile immédiat demandé sur toute action.
 */
export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', size = 'md', className = '', disabled, children, ...rest },
  ref
) {
  return (
    <motion.button
      ref={ref}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      whileHover={disabled ? undefined : { scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={`font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
});
