'use client';

import { motion } from 'framer-motion';
import { PlayerTile } from './ui/PlayerTile';
import { ScorePop } from './ui/ScorePop';

interface PlayerLike {
  id: string;
  nickname: string;
  score: number;
  streak: number;
  is_host: boolean;
  avatar_color: number;
  avatar_eyes: number;
  avatar_mouth: number;
}

interface Props {
  players: PlayerLike[];
  meId: string;
  /** Scores avant la manche (capturés par la page room) : active l'animation de compteur. */
  prevScores?: Map<string, number>;
  streakEnabled?: boolean;
  final?: boolean;
}

export function Leaderboard({ players, meId, prevScores, final = false }: Props) {
  const sorted = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="flex flex-col gap-2">
      {final && sorted[0] && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.1 }}
          className="mb-1 text-center"
        >
          <span className="text-4xl">🏆</span>
          <p className="mt-1 text-lg font-black text-white">{sorted[0].nickname}</p>
          <p className="text-sm text-zinc-400">remporte la partie !</p>
        </motion.div>
      )}
      <motion.ul layout className="flex flex-col gap-2">
        {sorted.map((p, i) => (
          <motion.li
            layout
            key={p.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30, delay: i * 0.04 }}
          >
            <PlayerTile
              player={p}
              isMe={p.id === meId}
              rank={i}
              size={i === 0 && final ? 52 : 44}
              right={
                <span className="font-mono text-sm font-bold text-zinc-200">
                  <ScorePop value={p.score} from={prevScores?.get(p.id)} /> pts
                </span>
              }
            />
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}
