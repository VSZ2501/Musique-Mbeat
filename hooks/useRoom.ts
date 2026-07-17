'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Room, Player, Song, Vote } from '@/lib/types';

export function useRoom(code: string) {
  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [songs, setSongs] = useState<Song[]>([]);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const refetch = useCallback(async (roomId: string, table: 'players' | 'songs' | 'votes') => {
    const { data } = await supabase.from(table).select('*').eq('room_id', roomId);
    if (table === 'players') setPlayers((data ?? []) as Player[]);
    if (table === 'songs') setSongs((data ?? []) as Song[]);
    if (table === 'votes') setVotes((data ?? []) as Vote[]);
  }, []);

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;

    (async () => {
      const { data: r } = await supabase
        .from('rooms')
        .select('*')
        .eq('code', code.toUpperCase())
        .single();

      if (cancelled) return;

      if (!r) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setRoom(r as Room);
      await Promise.all([refetch(r.id, 'players'), refetch(r.id, 'songs'), refetch(r.id, 'votes')]);
      if (cancelled) return;
      setLoading(false);

      channel = supabase
        .channel(`room:${r.id}:${Math.random().toString(36).slice(2)}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${r.id}` },
          (payload) => setRoom(payload.new as Room)
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'players', filter: `room_id=eq.${r.id}` },
          () => refetch(r.id, 'players')
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'songs', filter: `room_id=eq.${r.id}` },
          () => refetch(r.id, 'songs')
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'votes', filter: `room_id=eq.${r.id}` },
          () => refetch(r.id, 'votes')
        )
        .subscribe();
    })();

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [code, refetch]);

  return { room, players, songs, votes, loading, notFound };
}