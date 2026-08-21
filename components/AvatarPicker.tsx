'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Avatar } from './Avatar';
import {
  PALETTES,
  GRADIENT_STYLES,
  SHAPES,
  ACCESSORIES,
  EYE_STYLES,
  MOUTH_STYLES,
  decodeAvatarIndices,
  encodeAvatar,
  randomAvatar,
  type AvatarConfig,
} from '@/lib/avatar';

export { randomAvatar };
export type { AvatarConfig };

const TABS = [
  { id: 'couleur', label: 'Couleur', emoji: '🎨' },
  { id: 'forme', label: 'Forme', emoji: '⬡' },
  { id: 'yeux', label: 'Yeux', emoji: '👀' },
  { id: 'bouche', label: 'Bouche', emoji: '👄' },
  { id: 'accessoire', label: 'Style', emoji: '🎩' },
] as const;
type TabId = (typeof TABS)[number]['id'];

interface Props {
  value: AvatarConfig;
  onChange: (cfg: AvatarConfig) => void;
}

export function AvatarPicker({ value, onChange }: Props) {
  const [tab, setTab] = useState<TabId>('couleur');
  const { paletteIndex, gradientIndex, shapeIndex, eyeIndex, accessoryIndex, mouthIndex } =
    decodeAvatarIndices(value);

  const set = (
    partial: Partial<{
      paletteIndex: number;
      gradientIndex: number;
      shapeIndex: number;
      eyeIndex: number;
      accessoryIndex: number;
      mouthIndex: number;
    }>
  ) => {
    onChange(
      encodeAvatar({
        paletteIndex,
        gradientIndex,
        shapeIndex,
        eyeIndex,
        accessoryIndex,
        mouthIndex,
        ...partial,
      })
    );
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="mb-4 flex items-center justify-center gap-4">
        <motion.div
          key={`${value.color}-${value.eyes}-${value.mouth}`}
          initial={{ scale: 0.75, rotate: -6, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
        >
          <Avatar {...value} size={88} />
        </motion.div>
        <motion.button
          type="button"
          onClick={() => onChange(randomAvatar())}
          whileTap={{ scale: 0.88, rotate: 20 }}
          whileHover={{ scale: 1.08 }}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--accent)]/40 bg-[var(--accent-15)] text-lg"
          aria-label="Avatar aléatoire"
          title="Avatar aléatoire"
        >
          🎲
        </motion.button>
      </div>

      <div className="mb-3 flex gap-1 overflow-x-auto rounded-xl bg-black/20 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`relative flex-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
              tab === t.id ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {tab === t.id && (
              <motion.span
                layoutId="avatar-tab-bg"
                className="absolute inset-0 rounded-lg bg-[var(--accent)]"
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
              />
            )}
            <span className="relative">
              {t.emoji} {t.label}
            </span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          transition={{ duration: 0.15 }}
          className="flex flex-wrap justify-center gap-2"
        >
          {tab === 'couleur' && (
            <>
              {PALETTES.map((p, i) => (
                <Swatch
                  key={p.name}
                  active={i === paletteIndex}
                  title={p.name}
                  onClick={() => set({ paletteIndex: i })}
                  style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }}
                />
              ))}
              <div className="mt-2 flex w-full justify-center gap-1.5">
                {GRADIENT_STYLES.map((g, i) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => set({ gradientIndex: i })}
                    className={`rounded-full border px-3 py-1 text-[11px] font-medium capitalize transition ${
                      i === gradientIndex
                        ? 'border-[var(--accent)] bg-[var(--accent-15)] text-white'
                        : 'border-white/10 text-zinc-500'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'forme' &&
            SHAPES.map((s, i) => (
              <PreviewOption
                key={s}
                active={i === shapeIndex}
                onClick={() => set({ shapeIndex: i })}
                avatar={{ ...value, eyes: i * 10 + eyeIndex }}
              />
            ))}

          {tab === 'yeux' &&
            EYE_STYLES.map((e, i) => (
              <PreviewOption
                key={e}
                active={i === eyeIndex}
                onClick={() => set({ eyeIndex: i })}
                avatar={{ ...value, eyes: shapeIndex * 10 + i }}
              />
            ))}

          {tab === 'bouche' &&
            MOUTH_STYLES.map((m, i) => (
              <PreviewOption
                key={m}
                active={i === mouthIndex}
                onClick={() => set({ mouthIndex: i })}
                avatar={{ ...value, mouth: accessoryIndex * 10 + i }}
              />
            ))}

          {tab === 'accessoire' &&
            ACCESSORIES.map((a, i) => (
              <PreviewOption
                key={a}
                active={i === accessoryIndex}
                onClick={() => set({ accessoryIndex: i })}
                avatar={{ ...value, mouth: i * 10 + mouthIndex }}
              />
            ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Swatch({
  active,
  onClick,
  style,
  title,
}: {
  active: boolean;
  onClick: () => void;
  style: React.CSSProperties;
  title: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      title={title}
      whileTap={{ scale: 0.85 }}
      whileHover={{ scale: 1.08 }}
      className={`h-10 w-10 rounded-full border-2 transition-shadow ${
        active ? 'border-white shadow-[0_0_0_3px_var(--accent)]' : 'border-white/20'
      }`}
      style={style}
    />
  );
}

function PreviewOption({
  active,
  onClick,
  avatar,
}: {
  active: boolean;
  onClick: () => void;
  avatar: AvatarConfig;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.88 }}
      whileHover={{ scale: 1.06 }}
      className={`rounded-xl border-2 p-1 transition-colors ${
        active ? 'border-[var(--accent)] bg-[var(--accent-10)]' : 'border-white/10 bg-white/5'
      }`}
    >
      <Avatar {...avatar} size={44} />
    </motion.button>
  );
}
