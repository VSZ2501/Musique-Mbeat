'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer } from './Timer';
import { Avatar } from './Avatar';
import { castVote, finishVoting } from '@/lib/game-actions';
import type { Room, Player, Vote } from '@/lib/types';

interface Props {
  room: Room;
  players: Player[];
  votes: Vote[];
  meId: string;
}

export function VoteScreen({ room, players, votes, meId }: Props) {
  const [pending, setPending] = useState(false);
  const isHost = room.host_id === meId;
  const songId = room.current_song_id!;
  const roundVotes = votes.filter((v) => v.song_id === songId);
  const myVote = roundVotes.find((v) => v.voter_id === meId);
  const closingRef = useRef(false);

  const closeRound = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    finishVoting(room.id, songId, room.streak_enabled);
  };

  useEffect(() => {
    if (isHost && roundVotes.length >= players.length) closeRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundVotes.length, players.length, isHost]);

  const vote = async (suspectId: string) => {
    if (myVote || pending || suspectId === meId) return;
    setPending(true);
    try {
      await castVote(room.id, songId, meId, suspectId);
    } finally {
      setPending(false);
    }
  };

  const progress = players.length ? roundVotes.length / players.length : 0;

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <p className="text-sm uppercase tracking-widest text-zinc-500">
          Musique {room.current_round + 1}
        </p>
        <h2 className="text-2xl font-black text-white sm:text-3xl">Qui a mis ça ? 🕵️</h2>
      </motion.div>

      <Timer
        startedAt={room.round_started_at!}
        duration={room.vote_duration}
        onExpire={isHost ? closeRound : undefined}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {players.map((p, i) => {
          const isMe = p.id === meId;
          const selected = myVote?.suspect_id === p.id;
          const hasVoted = roundVotes.some((v) => v.voter_id === p.id);
          const locked = isMe || !!myVote || pending;

          return (
            <motion.button
              key={p.id}
              onClick={() => vote(p.id)}
              disabled={locked}
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: selected ? 1.04 : 1,
              }}
              transition={{
                delay: i * 0.045,
                type: 'spring',
                stiffness: 380,
                damping: 24,
              }}
              whileHover={locked ? undefined : { scale: 1.06, y: -3 }}
              whileTap={locked ? undefined : { scale: 0.94 }}
              className={`relative flex min-h-[124px] flex-col items-center justify-center gap-2 rounded-2xl border p-3 sm:p-4 ${
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent-25)] shadow-[0_0_28px_-6px_var(--accent-glow)]'
                  : isMe
                  ? 'border-white/5 bg-white/5 opacity-55'
                  : myVote
                  ? 'border-white/10 bg-white/5 opacity-70'
                  : 'border-white/10 bg-white/5 hover:border-[var(--accent)]/60 hover:bg-[var(--accent-10)]'
              }`}
            >
              <AnimatePresence>
                {hasVoted && (
                  <motion.span
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 600, damping: 18 }}
                    className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white shadow-lg"
                    title="A voté"
                  >
                    ✓
                  </motion.span>
                )}
              </AnimatePresence>

              <motion.div
                animate={selected ? { rotate: [0, -8, 8, 0] } : {}}
                transition={{ duration: 0.45 }}
              >
                <Avatar color={p.avatar_color} eyes={p.avatar_eyes} mouth={p.avatar_mouth} size={56} />
              </motion.div>

              <span className="block w-full truncate text-center text-sm font-bold text-zinc-100">
                {p.nickname}
              </span>

              {isMe && <span className="text-[11px] text-zinc-500">(toi)</span>}

              <AnimatePresence>
                {selected && (
                  <motion.span
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent-2)]"
                  >
                    Ton vote
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-[var(--accent)]"
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 30 }}
          />
        </div>
        <motion.p
          key={myVote ? 'voted' : 'waiting'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm text-zinc-500"
        >
          {myVote
            ? `Vote enregistré · ${roundVotes.length}/${players.length} ont voté`
            : 'Clique sur ton suspect. Si c\u2019est ta musique, vote pour brouiller les pistes !'}
        </motion.p>
      </div>
    </div>
  );
}
