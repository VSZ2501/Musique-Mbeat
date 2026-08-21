'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { createRoom, joinRoom } from '@/lib/game-actions';
import { AvatarPicker, randomAvatar, type AvatarConfig } from '@/components/AvatarPicker';
import { Button } from '@/components/ui/Button';
import { Field, Select, Toggle, TextInput } from '@/components/ui/Form';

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
      const r = await createRoom(
        nickname.trim(),
        avatar,
        songsPerPlayer,
        voteDuration,
        streakEnabled,
        showVotes
      );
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
      <motion.a
        href="https://mbeat-hub.vercel.app"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mx-auto text-sm text-zinc-500 transition-colors hover:text-[var(--accent-2)]"
      >
        ← Mbeat-HUB
      </motion.a>

      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="text-center"
      >
        <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
          Musique<span className="text-[var(--accent)]">-M</span>beat
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Blind test entre amis. Trouve qui a mis la musique.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
      >
        <TextInput
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={20}
          placeholder="Ton pseudo"
          className="w-full text-center text-lg font-semibold"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14 }}
      >
        <AvatarPicker value={avatar} onChange={setAvatar} />
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
      >
        <h2 className="mb-4 font-bold text-white">Créer une partie</h2>
        <div className="flex flex-col gap-3.5">
          <Field label="Musiques par joueur">
            <Select value={songsPerPlayer} onChange={setSongsPerPlayer} options={[1, 2, 3, 4, 5]} />
          </Field>
          <Field label="Temps de vote">
            <Select value={voteDuration} onChange={setVoteDuration} options={[30, 45, 60]} suffix="s" />
          </Field>
          <Field label="Bonus streak 🔥">
            <Toggle checked={streakEnabled} onChange={setStreakEnabled} />
          </Field>
          <Field label="Montrer les votes au reveal">
            <Toggle checked={showVotes} onChange={setShowVotes} />
          </Field>
        </div>
        <Button
          size="lg"
          onClick={handleCreate}
          disabled={!nickOk || busy}
          className="mt-5 w-full"
        >
          {busy ? 'Création…' : 'Créer la room'}
        </Button>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.26 }}
        className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
      >
        <h2 className="mb-4 font-bold text-white">Rejoindre</h2>
        <div className="flex gap-2">
          <TextInput
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={4}
            placeholder="CODE"
            className="w-28 text-center font-mono text-xl tracking-[0.2em]"
          />
          <Button
            variant="secondary"
            size="lg"
            onClick={handleJoin}
            disabled={!nickOk || code.length !== 4 || busy}
            className="flex-1"
          >
            Rejoindre
          </Button>
        </div>
      </motion.section>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-sm text-red-400"
        >
          {error}
        </motion.p>
      )}
    </main>
  );
}
