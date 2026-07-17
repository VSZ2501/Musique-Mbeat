export type RoomStatus = 'lobby' | 'submitting' | 'playing' | 'voting' | 'reveal' | 'finished';

export interface Room {
  id: string;
  code: string;
  status: RoomStatus;
  songs_per_player: number;
  vote_duration: number;
  streak_enabled: boolean;
  show_votes: boolean;
  current_song_id: string | null;
  current_round: number;
  round_started_at: string | null;
  host_id: string | null;
}

export interface Player {
  id: string;
  room_id: string;
  nickname: string;
  score: number;
  streak: number;
  is_host: boolean;
  avatar_color: number;
  avatar_eyes: number;
  avatar_mouth: number;
}

export interface Song {
  id: string;
  room_id: string;
  player_id: string;
  youtube_id: string;
  start_time: number;
  play_order: number | null;
}

export interface Vote {
  id: string;
  room_id: string;
  song_id: string;
  voter_id: string;
  suspect_id: string;
}

export interface RoundScore {
  points: number;
  streak: number;
  correct: boolean | null;
}
