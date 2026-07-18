import { supabase } from './supabase';
import { smartShuffle } from './shuffle';
import { computeRoundScores } from './scoring';
import type { Player, Song, Vote } from './types';
import type { AvatarConfig } from '@/components/AvatarPicker';

export async function createRoom(
  nickname: string,
  avatar: AvatarConfig,
  songsPerPlayer: number,
  voteDuration: number,
  streakEnabled: boolean,
  showVotes: boolean
) {
  const { data, error } = await supabase.rpc('create_room', {
    p_nickname: nickname,
    p_songs_per_player: songsPerPlayer,
    p_vote_duration: voteDuration,
    p_streak_enabled: streakEnabled,
    p_show_votes: showVotes,
    p_avatar_color: avatar.color,
    p_avatar_eyes: avatar.eyes,
    p_avatar_mouth: avatar.mouth,
  });
  if (error) throw error;
  return data as { room_code: string; room_id: string; player_id: string };
}

export async function joinRoom(code: string, nickname: string, avatar: AvatarConfig) {
  const { data: room, error: e1 } = await supabase
    .from('rooms')
    .select('id, status')
    .eq('code', code.toUpperCase())
    .single();
  if (e1 || !room) throw new Error('Room introuvable');
  if (room.status !== 'lobby') throw new Error('La partie a déjà commencé');

  const { data: player, error: e2 } = await supabase
    .from('players')
    .insert({
      room_id: room.id,
      nickname,
      avatar_color: avatar.color,
      avatar_eyes: avatar.eyes,
      avatar_mouth: avatar.mouth,
    })
    .select()
    .single();
  if (e2) throw new Error('Pseudo déjà pris');
  return { roomId: room.id, playerId: player.id };
}

export async function openSubmissions(roomId: string) {
  await supabase.from('rooms').update({ status: 'submitting' }).eq('id', roomId);
}

export async function submitSongs(
  roomId: string,
  playerId: string,
  songs: { youtube_id: string; start_time: number }[]
) {
  const { error } = await supabase
    .from('songs')
    .insert(songs.map((s) => ({ ...s, room_id: roomId, player_id: playerId })));
  if (error) throw error;
}

export async function startGame(roomId: string) {
  const { data: songs } = await supabase.from('songs').select('*').eq('room_id', roomId);
  const ordered = smartShuffle((songs ?? []) as Song[]);
  await Promise.all(
    ordered.map((s, i) => supabase.from('songs').update({ play_order: i }).eq('id', s.id))
  );
  await startRound(roomId, 0, ordered[0].id);
}

export async function startRound(roomId: string, round: number, songId: string) {
  await supabase
    .from('rooms')
    .update({
      status: 'playing',
      current_round: round,
      current_song_id: songId,
      round_started_at: new Date().toISOString(),
    })
    .eq('id', roomId);
}

export async function openVoting(roomId: string) {
  await supabase
    .from('rooms')
    .update({ status: 'voting', round_started_at: new Date().toISOString() })
    .eq('id', roomId);
}

export async function castVote(
  roomId: string,
  songId: string,
  voterId: string,
  suspectId: string
) {
  await supabase
    .from('votes')
    .insert({ room_id: roomId, song_id: songId, voter_id: voterId, suspect_id: suspectId });
}

export async function finishVoting(roomId: string, songId: string, streakEnabled: boolean) {
  const [{ data: song }, { data: votes }, { data: players }] = await Promise.all([
    supabase.from('songs').select('*').eq('id', songId).single(),
    supabase.from('votes').select('*').eq('song_id', songId),
    supabase.from('players').select('*').eq('room_id', roomId),
  ]);

  const scores = computeRoundScores(
    song as Song,
    (votes ?? []) as Vote[],
    (players ?? []) as Player[],
    streakEnabled
  );

  await Promise.all(
    (players as Player[]).map((p) => {
      const r = scores.get(p.id)!;
      return supabase
        .from('players')
        .update({ score: p.score + r.points, streak: r.streak })
        .eq('id', p.id);
    })
  );

  await supabase.from('rooms').update({ status: 'reveal' }).eq('id', roomId);
}

export async function nextRound(roomId: string, currentRound: number) {
  const { data: next } = await supabase
    .from('songs')
    .select('id')
    .eq('room_id', roomId)
    .eq('play_order', currentRound + 1)
    .maybeSingle();

  if (next) {
    await startRound(roomId, currentRound + 1, next.id);
  } else {
    await supabase.from('rooms').update({ status: 'finished' }).eq('id', roomId);
  }
}

export async function kickPlayer(playerId: string) {
  await supabase.from('players').delete().eq('id', playerId);
}
