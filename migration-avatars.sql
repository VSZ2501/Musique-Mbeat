-- Migration avatars — à exécuter dans le SQL Editor Supabase

alter table players
  add column avatar_color int not null default 0,
  add column avatar_eyes int not null default 0,
  add column avatar_mouth int not null default 0;

drop function if exists create_room(text, int, int, boolean, boolean);

create or replace function create_room(
  p_nickname text,
  p_songs_per_player int,
  p_vote_duration int,
  p_streak_enabled boolean,
  p_show_votes boolean default true,
  p_avatar_color int default 0,
  p_avatar_eyes int default 0,
  p_avatar_mouth int default 0
) returns json language plpgsql security definer as $$
declare
  v_room rooms;
  v_player players;
begin
  insert into rooms (code, songs_per_player, vote_duration, streak_enabled, show_votes)
  values (generate_room_code(), p_songs_per_player, p_vote_duration, p_streak_enabled, p_show_votes)
  returning * into v_room;

  insert into players (room_id, nickname, is_host, avatar_color, avatar_eyes, avatar_mouth)
  values (v_room.id, p_nickname, true, p_avatar_color, p_avatar_eyes, p_avatar_mouth)
  returning * into v_player;

  update rooms set host_id = v_player.id where id = v_room.id;

  return json_build_object('room_code', v_room.code, 'room_id', v_room.id, 'player_id', v_player.id);
end $$;
