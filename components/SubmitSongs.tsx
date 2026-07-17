'use client';

import { useMemo, useState } from 'react';
import { parseYouTubeUrl } from '@/lib/youtube';
import { submitSongs, startGame } from '@/lib/game-actions';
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
      <div className="text-center">
        <h2 className="text-xl font-bold text-white">Tes musiques</h2>
        <p className="text-sm text-zinc-400">
          Colle {n > 1 ? `${n} liens` : 'un lien'} YouTube. Reste discret… 🤫
        </p>
      </div>

      {mySubmitted ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center text-emerald-300">
          Musiques envoyées ✓
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {urls.map((url, i) => (
            <div key={i} className="rounded-xl border border-white/10 bg-white/5 p-3">
              <input
                type="url"
                placeholder={`Lien YouTube n°${i + 1}`}
                value={url}
                onChange={(e) => handleUrl(i, e.target.value)}
                className={`w-full rounded-lg border bg-black/30 px-3 py-2 text-sm text-white placeholder-zinc-600 outline-none ${
                  url && !parsed[i] ? 'border-red-500/60' : 'border-white/10 focus:border-fuchsia-500'
                }`}
              />
              <div className="mt-2 flex items-center gap-2">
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
                  className="w-20 rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-sm text-white outline-none focus:border-fuchsia-500"
                />
              </div>
            </div>
          ))}
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            onClick={handleSubmit}
            disabled={!allValid || submitting}
            className="rounded-xl bg-fuchsia-600 py-3 font-semibold text-white hover:bg-fuchsia-500 disabled:opacity-40"
          >
            {submitting ? 'Envoi…' : 'Valider mes musiques'}
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center text-sm text-zinc-400">
        Joueurs prêts : {readyCount}/{players.length}
      </div>

      {isHost && (
        <button
          onClick={() => startGame(room.id)}
          disabled={!allReady}
          className="rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
        >
          {allReady ? 'Lancer la partie 🎵' : 'En attente des joueurs…'}
        </button>
      )}
    </div>
  );
}
