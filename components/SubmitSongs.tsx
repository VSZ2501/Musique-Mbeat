'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { parseYouTubeUrl } from '@/lib/youtube';
import { submitSongs, startGame } from '@/lib/game-actions';
import { Button } from './ui/Button';
import { TextInput } from './ui/Form';
import type { Room, Player, Song } from '@/lib/types';

interface Props {
  room: Room;
  players: Player[];
  songs: Song[];
  meId: string;
}

export function SubmitSongs({ room, players, songs, meId }: Props) {
  const n = room.songs_per_player;
  const [urls, setUrls] = useState<string[]>(Array(n).fill(''));
  const [starts, setStarts] = useState<string[]>(Array(n).fill(''));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isHost = room.host_id === meId;
  const mySubmitted = songs.some((s) => s.player_id === meId);
  const readyCount = players.filter((p) =>
    songs.filter((s) => s.player_id === p.id).length >= n
  ).length;
  const allReady = readyCount === players.length;

  const parsed = useMemo(() => urls.map((u) => parseYouTubeUrl(u)), [urls]);
  const allValid = parsed.every(Boolean);

  const handleUrl = (i: number, value: string) => {
    const next = [...urls];
    next[i] = value;
    setUrls(next);
    const p = parseYouTubeUrl(value);
    if (p && p.startTime > 0 && !starts[i]) {
      const s = [...starts];
      s[i] = String(p.startTime);
      setStarts(s);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      await submitSongs(
        room.id,
        meId,
        parsed.map((p, i) => ({
          youtube_id: p!.videoId,
          start_time: starts[i] ? Math.max(0, parseInt(starts[i], 10) || 0) : p!.startTime,
        }))
      );
    } catch {
      setError('Erreur lors de la soumission, réessaie.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h2 className="text-2xl font-black text-white">Tes musiques 🎧</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Colle {n > 1 ? `${n} liens` : 'un lien'} YouTube. Reste discret… 🤫
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {mySubmitted ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 340, damping: 18 }}
            className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-center"
          >
            <motion.p
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 400, damping: 12 }}
              className="text-4xl"
            >
              ✓
            </motion.p>
            <p className="mt-2 font-bold text-emerald-300">Musiques envoyées</p>
          </motion.div>
        ) : (
          <motion.div key="form" exit={{ opacity: 0, y: -8 }} className="flex flex-col gap-3">
            {urls.map((url, i) => {
              const invalid = !!url && !parsed[i];
              const valid = !!parsed[i];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className={`rounded-xl border bg-white/5 p-3 transition-colors ${
                    invalid
                      ? 'border-red-500/50'
                      : valid
                      ? 'border-emerald-500/40'
                      : 'border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-zinc-400">
                      {i + 1}
                    </span>
                    <TextInput
                      type="url"
                      placeholder="Lien YouTube"
                      value={url}
                      onChange={(e) => handleUrl(i, e.target.value)}
                      className="min-w-0 flex-1 !bg-black/30 !py-2 text-sm"
                    />
                    <AnimatePresence>
                      {valid && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="text-emerald-400"
                        >
                          ✓
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="mt-2 flex items-center gap-2 pl-8">
                    <label className="text-xs text-zinc-500">Début (sec, optionnel)</label>
                    <input
                      type="number"
                      min={0}
                      value={starts[i]}
                      onChange={(e) => {
                        const s = [...starts];
                        s[i] = e.target.value;
                        setStarts(s);
                      }}
                      className="w-20 rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-sm text-white outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </div>
                </motion.div>
              );
            })}
            {error && <p className="text-sm text-red-400">{error}</p>}
            <Button size="lg" onClick={handleSubmit} disabled={!allValid || submitting}>
              {submitting ? 'Envoi…' : 'Valider mes musiques'}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-zinc-400">Joueurs prêts</span>
          <span className="font-bold text-white">
            {readyCount}/{players.length}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-[var(--accent)]"
            animate={{ width: `${players.length ? (readyCount / players.length) * 100 : 0}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 30 }}
          />
        </div>
      </div>

      {isHost && (
        <Button variant="success" size="lg" onClick={() => startGame(room.id)} disabled={!allReady}>
          {allReady ? 'Lancer la partie 🎵' : 'En attente des joueurs…'}
        </Button>
      )}
    </div>
  );
}
