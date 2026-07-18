'use client';

import { use, useEffect, useRef, useState } from 'react';
import { useRoom } from '@/hooks/useRoom';
import { joinRoom, openVoting } from '@/lib/game-actions';
import { Lobby } from '@/components/Lobby';
import { SubmitSongs } from '@/components/SubmitSongs';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import { VoteScreen } from '@/components/VoteScreen';
import { RevealScreen } from '@/components/RevealScreen';
import { Leaderboard } from '@/components/Leaderboard';
import { AvatarPicker, randomAvatar, type AvatarConfig } from '@/components/AvatarPicker';
import { Avatar } from '@/components/Avatar';

const INTRO_SECONDS = 3;

export default function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const { room, players, songs, votes, loading, notFound } = useRoom(code);
  const [meId, setMeId] = useState<string | null>(null);
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState<AvatarConfig>({ color: 0, eyes: 0, mouth: 0 });
  const [joinError, setJoinError] = useState('');
  const prevScoresRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    setMeId(localStorage.getItem(`mbeat:${code.toUpperCase()}`));
    setAvatar(randomAvatar());
  }, [code]);

  useEffect(() => {
    if (room?.status === 'voting') {
      prevScoresRef.current = new Map(players.map((p) => [p.id, p.score]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.status]);

  const isHost = !!room && !!meId && room.host_id === meId;
  useEffect(() => {
    if (!isHost || room?.status !== 'playing') return;
    const elapsed = Date.now() - new Date(room.round_started_at!).getTime();
    const t = setTimeout(() => openVoting(room.id), Math.max(0, INTRO_SECONDS * 1000 - elapsed));
    return () => clearTimeout(t);
  }, [isHost, room?.status, room?.round_started_at, room?.id]);

  if (loading) return <Center>Chargement…</Center>;
  if (notFound || !room) return <Center>Room introuvable 😕</Center>;

  const me = players.find((p) => p.id === meId);

  if (!me) {
    const canJoin = room.status === 'lobby';
    return (
      <Center>
        <div className="flex w-full max-w-sm flex-col gap-4">
          <h1 className="text-center text-2xl font-bold text-white">
            Rejoindre <span className="font-mono text-fuchsia-300">{room.code}</span>
          </h1>
          {canJoin ? (
            <>
              <input
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={20}
                placeholder="Ton pseudo"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center text-white placeholder-zinc-600 outline-none focus:border-fuchsia-500"
              />
              <AvatarPicker value={avatar} onChange={setAvatar} />
              <button
                onClick={async () => {
                  try {
                    const r = await joinRoom(code, nickname.trim(), avatar);
                    localStorage.setItem(`mbeat:${code.toUpperCase()}`, r.playerId);
                    setMeId(r.playerId);
                  } catch (e) {
                    setJoinError(e instanceof Error ? e.message : 'Erreur.');
                  }
                }}
                disabled={nickname.trim().length < 1}
                className="rounded-xl bg-fuchsia-600 py-3 font-semibold text-white hover:bg-fuchsia-500 disabled:opacity-40"
              >
                Rejoindre
              </button>
              {joinError && <p className="text-center text-sm text-red-400">{joinError}</p>}
            </>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-center text-zinc-400">La partie a déjà commencé.</p>
              {players.length > 0 && (
                <>
                  <p className="text-center text-sm text-zinc-500">
                    Tu étais dans la partie ? Reprends ta place :
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {players.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          localStorage.setItem(`mbeat:${code.toUpperCase()}`, p.id);
                          setMeId(p.id);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2 text-left hover:border-fuchsia-500/60 hover:bg-fuchsia-500/10"
                      >
                        <Avatar color={p.avatar_color} eyes={p.avatar_eyes} mouth={p.avatar_mouth} size={32} />
                        <span className="truncate text-sm font-medium text-zinc-200">{p.nickname}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </Center>
    );
  }

  const currentSong = songs.find((s) => s.id === room.current_song_id);
  const musicPlaying = (room.status === 'playing' || room.status === 'voting') && currentSong;

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8">
      {musicPlaying && (
        <div className="mb-6 flex justify-center">
          <YouTubePlayer videoId={currentSong.youtube_id} startTime={currentSong.start_time} />
        </div>
      )}

      {room.status === 'lobby' && <Lobby room={room} players={players} meId={me.id} />}
      {room.status === 'submitting' && (
        <SubmitSongs room={room} players={players} songs={songs} meId={me.id} />
      )}
      {room.status === 'playing' && (
        <Center>
          <p className="animate-pulse text-2xl font-bold text-fuchsia-300">
            🎵 Musique {room.current_round + 1}/{songs.length}…
          </p>
        </Center>
      )}
      {room.status === 'voting' && (
        <VoteScreen room={room} players={players} votes={votes} meId={me.id} />
      )}
      {room.status === 'reveal' && (
        <RevealScreen
          room={room}
          players={players}
          songs={songs}
          votes={votes}
          meId={me.id}
          prevScores={prevScoresRef.current}
        />
      )}
      {room.status === 'finished' && (
        <div className="mx-auto flex max-w-md flex-col gap-6">
          <h2 className="text-center text-3xl font-black text-white">🏆 Fin de partie !</h2>
          <Leaderboard players={players} meId={me.id} streakEnabled={room.streak_enabled} final />
          <a
            href="/"
            className="rounded-xl bg-fuchsia-600 py-3 text-center font-semibold text-white hover:bg-fuchsia-500"
          >
            Nouvelle partie
          </a>
        </div>
      )}
    </main>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 text-zinc-300">
      {children}
    </div>
  );
}
