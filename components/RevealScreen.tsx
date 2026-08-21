'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Leaderboard } from './Leaderboard';
import { Avatar } from './Avatar';
import { Button } from './ui/Button';
import { nextRound } from '@/lib/game-actions';
import type { Room, Player, Song, Vote } from '@/lib/types';

interface Props {
  room: Room;
  players: Player[];
  songs: Song[];
  votes: Vote[];
  meId: string;
  prevScores: Map<string, number>;
}

export function RevealScreen({ room, players, songs, votes, meId, prevScores }: Props) {
  const song = songs.find((s) => s.id === room.current_song_id);
  if (!song) return null;

  const author = players.find((p) => p.id === song.player_id);
  const roundVotes = votes.filter((v) => v.song_id === song.id);
  const nobodyFound = !roundVotes.some(
    (v) => v.suspect_id === song.player_id && v.voter_id !== song.player_id
  );
  const isHost = room.host_id === meId;
  const isLast = room.current_round + 1 >= songs.length;
  const byId = (id: string) => players.find((p) => p.id === id);

  const MiniAvatar = ({ id }: { id: string }) => {
    const p = byId(id);
    if (!p) return null;
    return <Avatar color={p.avatar_color} eyes={p.avatar_eyes} mouth={p.avatar_mouth} size={22} />;
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <AnimatePresence>
        {nobodyFound && (
          <motion.video
            src="/squeezie.mp4"
            autoPlay
            loop
            muted
            playsInline
            initial={{ opacity: 0, scale: 0.7, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.5 }}
            className="pointer-events-none fixed bottom-4 right-4 z-50 w-40 rounded-xl border-2 border-[var(--accent)]/60 shadow-2xl shadow-[var(--accent-glow)] sm:w-72"
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        className="relative overflow-hidden rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-10)] p-6 text-center shadow-[0_0_50px_-20px_var(--accent-glow)]"
      >
        <motion.div
          aria-hidden
          initial={{ x: '-120%' }}
          animate={{ x: '120%' }}
          transition={{ duration: 1.1, delay: 0.25, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-12 bg-white/10 blur-md"
        />

        <p className="text-sm text-zinc-400">C'était la musique de…</p>

        <div className="my-3 flex items-center justify-center gap-3">
          {author && (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 }}
            >
              <Avatar
                color={author.avatar_color}
                eyes={author.avatar_eyes}
                mouth={author.avatar_mouth}
                size={64}
              />
            </motion.div>
          )}
          <motion.p
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 300, damping: 20 }}
            className="text-3xl font-black text-[var(--accent-2)] sm:text-4xl"
          >
            {author?.nickname}
          </motion.p>
        </div>

        {nobodyFound && (
          <motion.p
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.55, type: 'spring', stiffness: 400, damping: 12 }}
            className="text-sm font-bold text-emerald-300"
          >
            Personne ne l'a démasqué · +3 points 😈
          </motion.p>
        )}
        {author?.id === meId && !nobodyFound && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="text-sm text-zinc-400"
          >
            Démasqué ! 😅
          </motion.p>
        )}

        <a
          href={`https://youtu.be/${song.youtube_id}${song.start_time ? `?t=${song.start_time}` : ''}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-sm text-zinc-400 underline transition-colors hover:text-white"
        >
          Voir la vidéo ↗
        </a>
      </motion.div>

      {room.show_votes && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="rounded-2xl border border-white/10 bg-white/5 p-4"
        >
          <p className="mb-3 text-sm text-zinc-400">Les votes</p>
          <ul className="flex flex-col gap-1.5 text-sm">
            {roundVotes.map((v, i) => {
              const isDecoy = v.voter_id === song.player_id;
              const correct = v.suspect_id === song.player_id;
              return (
                <motion.li
                  key={v.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.07, type: 'spring', stiffness: 400, damping: 28 }}
                  className={`flex flex-wrap items-center gap-2 rounded-lg px-2 py-1.5 ${
                    correct && !isDecoy ? 'bg-emerald-500/10' : ''
                  }`}
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7 + i * 0.07, type: 'spring', stiffness: 600, damping: 16 }}
                  >
                    {isDecoy ? '🎭' : correct ? '✅' : '❌'}
                  </motion.span>
                  <MiniAvatar id={v.voter_id} />
                  <span className="font-semibold text-zinc-200">{byId(v.voter_id)?.nickname}</span>
                  <span className="text-zinc-600">→</span>
                  <MiniAvatar id={v.suspect_id} />
                  <span className="text-zinc-300">{byId(v.suspect_id)?.nickname}</span>
                </motion.li>
              );
            })}
            {players
              .filter((p) => !roundVotes.some((v) => v.voter_id === p.id))
              .map((p, i) => (
                <motion.li
                  key={p.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + (roundVotes.length + i) * 0.07 }}
                  className="flex items-center gap-2 px-2 py-1.5 text-zinc-500"
                >
                  <span>😴</span>
                  <MiniAvatar id={p.id} />
                  <span>{p.nickname} n'a pas voté</span>
                </motion.li>
              ))}
          </ul>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Leaderboard
          players={players}
          meId={meId}
          prevScores={prevScores}
          streakEnabled={room.streak_enabled}
        />
      </motion.div>

      {isHost && (
        <Button size="lg" onClick={() => nextRound(room.id, room.current_round)}>
          {isLast ? 'Voir le classement final 🏆' : 'Musique suivante →'}
        </Button>
      )}
    </div>
  );
}
