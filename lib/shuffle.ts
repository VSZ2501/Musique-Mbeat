import type { Song } from './types';

function fisherYates<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function hasAdjacentDuplicate(a: Song[]): boolean {
  for (let i = 1; i < a.length; i++) {
    if (a[i].player_id === a[i - 1].player_id) return true;
  }
  return false;
}

/**
 * Mélange uniforme parmi toutes les séquences sans deux musiques
 * consécutives du même joueur (rejection sampling). Aucune structure
 * cyclique exploitable : un joueur peut retomber dès la musique
 * suivante+1. Réparation locale en filet de sécurité si le tirage
 * échoue trop souvent (cas très déséquilibrés).
 */
export function smartShuffle(songs: Song[]): Song[] {
  for (let attempt = 0; attempt < 300; attempt++) {
    const a = fisherYates(songs);
    if (!hasAdjacentDuplicate(a)) return a;
  }
  return repair(fisherYates(songs));
}

function repair(a: Song[]): Song[] {
  const ok = (arr: Song[], i: number) =>
    (i === 0 || arr[i].player_id !== arr[i - 1].player_id) &&
    (i === arr.length - 1 || arr[i].player_id !== arr[i + 1].player_id);

  for (let i = 1; i < a.length; i++) {
    if (a[i].player_id !== a[i - 1].player_id) continue;
    for (const j of fisherYates([...a.keys()])) {
      if (j === i) continue;
      [a[i], a[j]] = [a[j], a[i]];
      if (ok(a, i) && ok(a, j)) break;
      [a[i], a[j]] = [a[j], a[i]];
    }
  }
  return a;
}