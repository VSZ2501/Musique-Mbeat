'use client';

import { Leaderboard } from './Leaderboard';
import { Avatar } from './Avatar';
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
      {nobodyFound && (
        <video
          src="/squeezie.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="pointer-events-none fixed bottom-4 right-4 z-50 w-52 rounded-xl border-2 border-fuchsia-500/60 shadow-2xl shadow-fuchsia-500/20 sm:w-72"
        />
      )}

      <div className="rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/10 p-6 text-center">
        <p className="text-sm text-zinc-400">C'était la musique de…</p>
        <div className="my-2 flex items-center justify-center gap-3">
          {author && (
            <Avatar color={author.avatar_color} eyes={author.avatar_eyes} mouth={author.avatar_mouth} size={48} />
          )}
          <p className="text-3xl font-bold text-fuchsia-300">{author?.nickname}</p>
        </div>
        {nobodyFound && (
          <p className="text-sm font-semibold text-emerald-300">
            Personne ne l'a démasqué · +3 points 😈
          </p>
        )}
        {author?.id === meId && !nobodyFound && (
          <p className="text-sm text-zinc-400">Démasqué ! 😅</p>
        )}
        <a
          href={`https://youtu.be/${song.youtube_id}${song.start_time ? `?t=${song.start_time}` : ''}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-sm text-zinc-400 underline hover:text-white"
        >
          Voir la vidéo ↗
        </a>
      </div>

      {room.show_votes && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="mb-3 text-sm text-zinc-400">Les votes</p>
          <ul className="flex flex-col gap-1.5 text-sm">
            {roundVotes.map((v) => {
              const isDecoy = v.voter_id === song.player_id;
              const correct = v.suspect_id === song.player_id;
              return (
                <li key={v.id} className="flex items-center gap-2 text-zinc-200">
                  <span>{isDecoy ? '🎭' : correct ? '✅' : '❌'}</span>
                  <MiniAvatar id={v.voter_id} />
                  <span className="font-medium">{byId(v.voter_id)?.nickname}</span>
                  <span className="text-zinc-500">→</span>
                  <MiniAvatar id={v.suspect_id} />
                  <span>{byId(v.suspect_id)?.nickname}</span>
                </li>
              );
            })}
            {players
              .filter((p) => !roundVotes.some((v) => v.voter_id === p.id))
              .map((p) => (
                <li key={p.id} className="flex items-center gap-2 text-zinc-500">
                  <span>😴</span>
                  <MiniAvatar id={p.id} />
                  <span>{p.nickname} n'a pas voté</span>
                </li>
              ))}
          </ul>
        </div>
      )}

      <Leaderboard players={players} meId={meId} prevScores={prevScores} streakEnabled={room.streak_enabled} />

      {isHost && (
        <button
          onClick={() => nextRound(room.id, room.current_round)}
          className="rounded-xl bg-fuchsia-600 py-3 font-semibold text-white hover:bg-fuchsia-500"
        >
          {isLast ? 'Voir le classement final 🏆' : 'Musique suivante →'}
        </button>
      )}
    </div>
  );
}
