'use client';

import { useEffect, useRef, useState } from 'react';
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

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <div className="text-center">
        <p className="text-sm uppercase tracking-widest text-zinc-500">
          Musique {room.current_round + 1}
        </p>
        <h2 className="text-2xl font-bold text-white">Qui a mis ça ? 🕵️</h2>
      </div>

      <Timer
        startedAt={room.round_started_at!}
        duration={room.vote_duration}
        onExpire={isHost ? closeRound : undefined}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {players.map((p) => {
          const isMe = p.id === meId;
          const selected = myVote?.suspect_id === p.id;
          const hasVoted = roundVotes.some((v) => v.voter_id === p.id);
          return (
            <button
              key={p.id}
              onClick={() => vote(p.id)}
              disabled={isMe || !!myVote || pending}
              className={`relative flex flex-col items-center gap-2 rounded-xl border p-4 transition ${
                selected
                  ? 'border-fuchsia-500 bg-fuchsia-500/20'
                  : isMe
                  ? 'border-white/5 bg-white/5 opacity-60'
                  : myVote
                  ? 'border-white/10 bg-white/5 opacity-70'
                  : 'border-white/10 bg-white/5 hover:border-fuchsia-500/60 hover:bg-fuchsia-500/10'
              }`}
            >
              {hasVoted && (
                <span
                  className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white"
                  title="A voté"
                >
                  ✓
                </span>
              )}
              <Avatar color={p.avatar_color} eyes={p.avatar_eyes} mouth={p.avatar_mouth} size={56} />
              <span className="block w-full truncate text-center font-semibold text-zinc-100">
                {p.nickname}
              </span>
              {isMe && <span className="text-xs text-zinc-500">(toi)</span>}
              {selected && <span className="text-xs text-fuchsia-300">Ton vote</span>}
            </button>
          );
        })}
      </div>

      <p className="text-center text-sm text-zinc-500">
        {myVote
          ? `Vote enregistré · ${roundVotes.length}/${players.length} ont voté`
          : 'Clique sur ton suspect. Si c\u2019est ta musique, vote pour brouiller les pistes !'}
      </p>
    </div>
  );
}
