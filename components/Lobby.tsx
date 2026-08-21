'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Avatar } from './Avatar';
import { Button } from './ui/Button';
import { openSubmissions, kickPlayer } from '@/lib/game-actions';
import type { Room, Player } from '@/lib/types';

interface Props {
  room: Room;
  players: Player[];
  meId: string;
}

export function Lobby({ room, players, meId }: Props) {
  const [copied, setCopied] = useState(false);
  const isHost = room.host_id === meId;

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/room/${room.code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className="relative overflow-hidden rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-10)] p-6 text-center shadow-[0_0_60px_-28px_var(--accent-glow)]"
      >
        <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Code de la room</p>
        <div className="my-3 flex justify-center gap-2">
          {room.code.split('').map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 16, rotateX: -60 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: 0.1 + i * 0.07, type: 'spring', stiffness: 380, damping: 20 }}
              className="flex h-14 w-12 items-center justify-center rounded-xl border border-[var(--accent)]/30 bg-black/30 font-mono text-3xl font-black text-[var(--accent-2)]"
            >
              {ch}
            </motion.span>
          ))}
        </div>
        <Button variant="secondary" size="sm" onClick={copyLink}>
          <AnimatePresence mode="wait">
            <motion.span
              key={copied ? 'ok' : 'copy'}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="inline-block"
            >
              {copied ? 'Lien copié ✓' : 'Copier le lien'}
            </motion.span>
          </AnimatePresence>
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
      >
        <p className="mb-3 text-sm text-zinc-400">
          Joueurs <span className="font-bold text-white">({players.length})</span>
        </p>
        <motion.ul layout className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {players.map((p) => (
              <motion.li
                layout
                key={p.id}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className={`flex flex-col items-center gap-1.5 rounded-xl p-2 ${
                  p.id === meId ? 'bg-[var(--accent-15)]' : 'bg-white/5'
                }`}
              >
                <div className="relative">
                  <Avatar color={p.avatar_color} eyes={p.avatar_eyes} mouth={p.avatar_mouth} size={48} />
                  {p.is_host && <span className="absolute -right-1 -top-1 text-sm">👑</span>}
                  {isHost && !p.is_host && (
                    <motion.button
                      whileTap={{ scale: 0.8 }}
                      whileHover={{ scale: 1.15 }}
                      onClick={() => confirm(`Retirer ${p.nickname} ?`) && kickPlayer(p.id)}
                      className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white"
                      title="Retirer ce joueur"
                    >
                      ✕
                    </motion.button>
                  )}
                </div>
                <span className="w-full truncate text-center text-xs font-medium text-zinc-200">
                  {p.nickname}
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="flex flex-wrap justify-center gap-2 text-xs"
      >
        {[
          `${room.songs_per_player} musique${room.songs_per_player > 1 ? 's' : ''}/joueur`,
          `${room.vote_duration}s de vote`,
          `Streak ${room.streak_enabled ? 'ON' : 'OFF'}`,
          `Votes ${room.show_votes ? 'visibles' : 'cachés'}`,
        ].map((chip) => (
          <span
            key={chip}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-zinc-400"
          >
            {chip}
          </span>
        ))}
      </motion.div>

      {isHost ? (
        <Button size="lg" onClick={() => openSubmissions(room.id)} disabled={players.length < 3}>
          {players.length < 3 ? 'Minimum 3 joueurs' : 'Ouvrir les soumissions'}
        </Button>
      ) : (
        <motion.p
          animate={{ opacity: [0.45, 1, 0.45] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="text-center text-sm text-zinc-500"
        >
          En attente du lancement par l'hôte…
        </motion.p>
      )}
    </div>
  );
}
