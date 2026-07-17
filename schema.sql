-- Musique-Mbeat — Schéma Supabase
-- À exécuter dans SQL Editor du dashboard

create extension if not exists "pgcrypto";

create type room_status as enum ('lobby', 'submitting', 'playing', 'voting', 'reveal', 'finished');

-- ROOMS
create table rooms (
  id uuid primary key default gen_random_uuid(),
  code char(4) not null unique,
  status room_status not null default 'lobby',
  songs_per_player int not null default 2 check (songs_per_player between 1 and 10),
  vote_duration int not null default 30 check (vote_duration between 30 and 60),
  streak_enabled boolean not null default false,
  show_votes boolean not null default true,
  current_song_id uuid,
  current_round int not null default 0,
  round_started_at timestamptz,
  host_id uuid,
  created_at timestamptz not null default now()
);

-- PLAYERS
create table players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  score int not null default 0,
  streak int not null default 0,
  is_host boolean not null default false,
  created_at timestamptz not null default now(),
  unique (room_id, nickname)
);

alter table rooms
  add constraint rooms_host_fk foreign key (host_id) references players(id) on delete set null;

-- SONGS
create table songs (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  player_id uuid not null references players(id) on delete cascade,
  youtube_id text not null check (char_length(youtube_id) = 11),
  start_time int not null default 0 check (start_time >= 0),
  play_order int,
  created_at timestamptz not null default now()
);

alter table rooms
  add constraint rooms_current_song_fk foreign key (current_song_id) references songs(id) on delete set null;

-- VOTES
create table votes (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  song_id uuid not null references songs(id) on delete cascade,
  voter_id uuid not null references players(id) on delete cascade,
  suspect_id uuid not null references players(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (song_id, voter_id),
  check (voter_id <> suspect_id)
);

-- INDEX
create index idx_players_room on players(room_id);
create index idx_songs_room_order on songs(room_id, play_order);
create index idx_votes_song on votes(song_id);

-- GÉNÉRATION DE CODE 4 LETTRES (sans I/O/L pour éviter les confusions)
create or replace function generate_room_code()
returns char(4) language plpgsql as $$
declare
  chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ';
  result char(4);
begin
  loop
    result := (
      select string_agg(substr(chars, (random() * length(chars))::int + 1, 1), '')
      from generate_series(1, 4)
    );
    exit when not exists (select 1 from rooms where code = result);
  end loop;
  return result;
end $$;

-- RPC : création atomique room + host
create or replace function create_room(
  p_nickname text,
  p_songs_per_player int,
  p_vote_duration int,
  p_streak_enabled boolean,
  p_show_votes boolean default true
) returns json language plpgsql security definer as $$
declare
  v_room rooms;
  v_player players;
begin
  insert into rooms (code, songs_per_player, vote_duration, streak_enabled, show_votes)
  values (generate_room_code(), p_songs_per_player, p_vote_duration, p_streak_enabled, p_show_votes)
  returning * into v_room;

  insert into players (room_id, nickname, is_host)
  values (v_room.id, p_nickname, true)
  returning * into v_player;

  update rooms set host_id = v_player.id where id = v_room.id;

  return json_build_object('room_code', v_room.code, 'room_id', v_room.id, 'player_id', v_player.id);
end $$;

-- RLS : pas d'auth, accès anon permissif (jeu éphémère par code de room)
alter table rooms enable row level security;
alter table players enable row level security;
alter table songs enable row level security;
alter table votes enable row level security;

create policy "anon_all_rooms" on rooms for all to anon using (true) with check (true);
create policy "anon_all_players" on players for all to anon using (true) with check (true);
create policy "anon_all_songs" on songs for all to anon using (true) with check (true);
create policy "anon_all_votes" on votes for all to anon using (true) with check (true);

-- REALTIME : diffusion des changements
alter publication supabase_realtime add table rooms;
alter publication supabase_realtime add table players;
alter publication supabase_realtime add table songs;
alter publication supabase_realtime add table votes;

-- NETTOYAGE : suppression des rooms > 24h (nécessite pg_cron, optionnel)
-- select cron.schedule('cleanup-rooms', '0 * * * *',
--   $$delete from rooms where created_at < now() - interval '24 hours'$$);
