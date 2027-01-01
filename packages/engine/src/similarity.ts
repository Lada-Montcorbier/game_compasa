// Why this file exists: "plays like a game you loved" and "too close to what you're playing" both
// ask which reference game a game is most similar to. Cosine similarity of factor levels answers
// both, computed here once.
import type { Factor, GameId } from '@game-compass/model';
import type { GameLevels } from './game-levels.ts';

export interface LevelVector {
  readonly gameId: GameId;
  readonly values: Float64Array;
  readonly length: number;
}

/** A game's levels in the factor list's order, with its length kept for cosine. */
export function toVector(
  gameId: GameId,
  levels: GameLevels,
  factors: readonly Factor[],
): LevelVector {
  const values = Float64Array.from(factors, (factor) => levels.get(factor.id)?.level ?? 0);
  return { gameId, values, length: Math.hypot(...values) };
}

/** 1 = the same mix of factors, 0 = nothing in common. A game with no levels matches nothing. */
export function cosineSimilarity(a: LevelVector, b: LevelVector): number {
  if (a.length === 0 || b.length === 0) return 0;
  let dot = 0;
  for (let i = 0; i < a.values.length; i += 1) dot += (a.values[i] ?? 0) * (b.values[i] ?? 0);
  return dot / (a.length * b.length);
}

/** The reference most similar to `game`, never the game itself; the first wins a tie. */
export function mostSimilar(
  game: LevelVector,
  references: readonly LevelVector[],
): { readonly gameId: GameId; readonly similarity: number } | undefined {
  let best: { gameId: GameId; similarity: number } | undefined;
  for (const reference of references) {
    if (reference.gameId === game.gameId) continue;
    const similarity = cosineSimilarity(game, reference);
    if (best === undefined || similarity > best.similarity) {
      best = { gameId: reference.gameId, similarity };
    }
  }
  return best;
}

/**
 * The sheet's ramp: nothing at 50% similarity or below, the full amount at 100%. Below 50% two
 * games share too little for the likeness to mean anything.
 */
export function similarityRamp(similarity: number): number {
  return Math.max(0, (similarity - 0.5) * 2);
}
