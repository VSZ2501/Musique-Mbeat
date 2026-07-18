'use client';

import { useState } from 'react';
import { Avatar } from './Avatar';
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
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
        <p className="text-sm text-zinc-400">Code de la room</p>
        <p className="my-2 font-mono text-5xl font-bold tracking-[0.3em] text-fuchsia-300">
          {room.code}
        </p>
        <button
          onClick={copyLink}
          className="rounded-lg border border-fuchsia-500/50 px-4 py-1.5 text-sm text-fuchsia-300 hover:bg-fuchsia-500/10"
        >
          {copied ? 'Lien copié ✓' : 'Copier le lien'}
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="mb-3 text-sm text-zinc-400">Joueurs ({players.length})</p>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {players.map((p) => (
            <li
              key={p.id}
              className={`flex flex-col items-center gap-1 rounded-xl p-2 ${
                p.id === meId ? 'bg-fuchsia-500/15' : 'bg-white/5'
              }`}
            >
              <div className="relative">
                <Avatar color={p.avatar_color} eyes={p.avatar_eyes} mouth={p.avatar_mouth} size={48} />
                {p.is_host && <span className="absolute -right-1 -top-1 text-sm">👑</span>}
                {isHost && !p.is_host && (
                  <button
                    onClick={() => confirm(`Retirer ${p.nickname} ?`) && kickPlayer(p.id)}
                    className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white hover:bg-red-500"
                    title="Retirer ce joueur"
                  >
                    ✕
                  </button>
                )}
              </div>
              <span className="w-full truncate text-center text-xs text-zinc-200">{p.nickname}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-400">
        {room.songs_per_player} musique{room.songs_per_player > 1 && 's'}/joueur ·{' '}
        {room.vote_duration}s de vote · Streak {room.streak_enabled ? 'ON' : 'OFF'} · Votes{' '}
        {room.show_votes ? 'visibles' : 'cachés'}
      </div>

      {isHost ? (
        <button
          onClick={() => openSubmissions(room.id)}
          disabled={players.length < 3}
          className="rounded-xl bg-fuchsia-600 py-3 font-semibold text-white hover:bg-fuchsia-500 disabled:opacity-40"
        >
          {players.length < 3 ? 'Minimum 3 joueurs' : 'Ouvrir les soumissions'}
        </button>
      ) : (
        <p className="text-center text-sm text-zinc-500">
          En attente du lancement par l'hôte…
        </p>
      )}
    </div>
  );
}
