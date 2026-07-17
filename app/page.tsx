'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createRoom, joinRoom } from '@/lib/game-actions';
import { AvatarPicker, randomAvatar, type AvatarConfig } from '@/components/AvatarPicker';

export default function Home() {
  const router = useRouter();
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState<AvatarConfig>({ color: 0, eyes: 0, mouth: 0 });
  const [code, setCode] = useState('');
  const [songsPerPlayer, setSongsPerPlayer] = useState(2);
  const [voteDuration, setVoteDuration] = useState(30);
  const [streakEnabled, setStreakEnabled] = useState(true);
  const [showVotes, setShowVotes] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setAvatar(randomAvatar());
  }, []);

  const savePlayer = (roomCode: string, playerId: string) => {
    localStorage.setItem(`mbeat:${roomCode.toUpperCase()}`, playerId);
  };

  const handleCreate = async () => {
    setError('');
    setBusy(true);
    try {
      const r = await createRoom(nickname.trim(), avatar, songsPerPlayer, voteDuration, streakEnabled, showVotes);
      savePlayer(r.room_code, r.player_id);
      router.push(`/room/${r.room_code}`);
    } catch {
      setError('Impossible de créer la room.');
      setBusy(false);
    }
  };

  const handleJoin = async () => {
    setError('');
    setBusy(true);
    try {
      const r = await joinRoom(code.trim(), nickname.trim(), avatar);
      savePlayer(code, r.playerId);
      router.push(`/room/${code.toUpperCase()}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur.');
      setBusy(false);
    }
  };

  const nickOk = nickname.trim().length >= 1;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-4 py-10">
      <a href="https://mbeat-hub.vercel.app" className="text-center text-sm text-zinc-500 hover:text-fuchsia-300">
        ← Mbeat-HUB
      </a>
      <div className="text-center">
        <h1 className="text-4xl font-black tracking-tight text-white">
          Musique<span className="text-fuchsia-400">-M</span>beat
        </h1>
        <p className="mt-1 text-sm text-zinc-400">Blind test entre amis. Trouve qui a mis la musique.</p>
      </div>

      <input
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        maxLength={20}
        placeholder="Ton pseudo"
        className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center text-white placeholder-zinc-600 outline-none focus:border-fuchsia-500"
      />

      <AvatarPicker value={avatar} onChange={setAvatar} />

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h2 className="mb-4 font-semibold text-white">Créer une partie</h2>
        <div className="flex flex-col gap-3 text-sm">
          <label className="flex items-center justify-between text-zinc-300">
            Musiques par joueur
            <select
              value={songsPerPlayer}
              onChange={(e) => setSongsPerPlayer(Number(e.target.value))}
              className="rounded-lg border border-white/10 bg-zinc-900 px-2 py-1"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center justify-between text-zinc-300">
            Temps de vote
            <select
              value={voteDuration}
              onChange={(e) => setVoteDuration(Number(e.target.value))}
              className="rounded-lg border border-white/10 bg-zinc-900 px-2 py-1"
            >
              {[30, 45, 60].map((n) => (
                <option key={n} value={n}>{n}s</option>
              ))}
            </select>
          </label>
          <label className="flex items-center justify-between text-zinc-300">
            Bonus streak 🔥
            <input type="checkbox" checked={streakEnabled} onChange={(e) => setStreakEnabled(e.target.checked)} className="h-4 w-4 accent-fuchsia-500" />
          </label>
          <label className="flex items-center justify-between text-zinc-300">
            Montrer les votes au reveal
            <input type="checkbox" checked={showVotes} onChange={(e) => setShowVotes(e.target.checked)} className="h-4 w-4 accent-fuchsia-500" />
          </label>
        </div>
        <button
          onClick={handleCreate}
          disabled={!nickOk || busy}
          className="mt-4 w-full rounded-xl bg-fuchsia-600 py-3 font-semibold text-white hover:bg-fuchsia-500 disabled:opacity-40"
        >
          Créer la room
        </button>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h2 className="mb-4 font-semibold text-white">Rejoindre</h2>
        <div className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={4}
            placeholder="CODE"
            className="w-28 rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-center font-mono text-lg tracking-widest text-white placeholder-zinc-600 outline-none focus:border-fuchsia-500"
          />
          <button
            onClick={handleJoin}
            disabled={!nickOk || code.length !== 4 || busy}
            className="flex-1 rounded-xl border border-fuchsia-500/60 py-3 font-semibold text-fuchsia-300 hover:bg-fuchsia-500/10 disabled:opacity-40"
          >
            Rejoindre
          </button>
        </div>
      </section>

      {error && <p className="text-center text-sm text-red-400">{error}</p>}
    </main>
  );
}
