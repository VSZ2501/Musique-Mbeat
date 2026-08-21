'use client';

import { motion } from 'framer-motion';
import { Avatar } from '@/components/Avatar';

interface PlayerLike {
  id: string;
  nickname: string;
  score?: number;
  streak?: number;
  is_host?: boolean;
  avatar_color: number;
  avatar_eyes: number;
  avatar_mouth: number;
}

interface Props {
  player: PlayerLike;
  isMe?: boolean;
  rank?: number;
  right?: React.ReactNode;
  size?: number;
}

/** Ligne joueur réutilisable : avatar, pseudo, badge hôte, flamme de streak, zone libre à droite. */
export function PlayerTile({ player, isMe, rank, right, size = 44 }: Props) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
      className={`flex items-center gap-3 rounded-xl border p-2.5 ${
        isMe ? 'border-[var(--accent)]/50 bg-[var(--accent-10)]' : 'border-white/10 bg-white/5'
      }`}
    >
      {rank !== undefined && (
        <span className="w-5 shrink-0 text-center text-sm font-bold text-zinc-500">
          {rank === 0 ? '🥇' : rank === 1 ? '🥈' : rank === 2 ? '🥉' : rank + 1}
        </span>
      )}
      <div className="relative shrink-0">
        <Avatar color={player.avatar_color} eyes={player.avatar_eyes} mouth={player.avatar_mouth} size={size} />
        {player.is_host && <span className="absolute -right-1 -top-1 text-sm">👑</span>}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-zinc-100">{player.nickname}</p>
        {!!player.streak && player.streak >= 2 && (
          <motion.p
            key={player.streak}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 15 }}
            className="text-xs text-orange-400"
          >
            🔥 {player.streak}
          </motion.p>
        )}
      </div>
      {right}
    </motion.div>
  );
}
