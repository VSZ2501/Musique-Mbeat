import type { Player, Song, Vote, RoundScore } from './types';

/**
 * Règles :
 * - +1 si bonne réponse, +2 si SEUL à avoir trouvé.
 * - +3 pour l'auteur si personne ne l'a démasqué.
 * - Streak (option) : +1 bonus à partir de la 3e bonne réponse consécutive.
 *   Absence de vote = erreur (streak reset). Le vote de l'auteur (leurre)
 *   est ignoré : ni point ni impact sur son streak.
 */
export function computeRoundScores(
  song: Song,
  votes: Vote[],
  players: Player[],
  streakEnabled: boolean
): Map<string, RoundScore> {
  const authorId = song.player_id;
  const voteByPlayer = new Map(votes.map((v) => [v.voter_id, v]));
  const correctVoters = votes.filter(
    (v) => v.suspect_id === authorId && v.voter_id !== authorId
  );
  const results = new Map<string, RoundScore>();

  for (const p of players) {
    if (p.id === authorId) {
      results.set(p.id, {
        points: correctVoters.length === 0 ? 3 : 0,
        streak: p.streak,
        correct: null,
      });
      continue;
    }

    const vote = voteByPlayer.get(p.id);
    const correct = vote?.suspect_id === authorId;
    const newStreak = correct ? p.streak + 1 : 0;
    let points = 0;
    if (correct) {
      points = correctVoters.length === 1 ? 2 : 1;
      if (streakEnabled && newStreak >= 3) points += 1;
    }
    results.set(p.id, { points, streak: newStreak, correct });
  }

  return results;
}
