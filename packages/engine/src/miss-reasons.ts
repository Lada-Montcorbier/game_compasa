// Why this file exists: turns a player's "why did it miss?" answers into learning. A reason about
// an existing factor corrects that game's level for them; a reason no factor covers is counted,
// and one that keeps coming back is suggested as a new factor (decision 0010).
import {
  missIdeaSchema,
  missReasonsSchema,
  missRules,
  type FactorLevel,
  type GameId,
  type MissIdea,
  type MissReason,
  type Override,
  type Profile,
} from '@game-compass/model';
import type { GameLevels } from './game-levels.ts';

/** Whether a rating is far enough from the prediction to ask why. */
export function isBigMiss(rated: number, predicted: number): boolean {
  return Math.abs(rated - predicted) >= missRules.bigMissFrom;
}

/**
 * Records the reasons on the player's rating of `gameId` and returns the updated profile; the
 * input is not changed. Each factor reason moves that game's level one step for this player, from
 * the level the engine used. A level already at 0 or 3 stays there.
 */
export function applyMissReasons(
  profile: Profile,
  gameId: GameId,
  reasons: readonly MissReason[],
  levels: ReadonlyMap<GameId, GameLevels>,
): Profile {
  const checked = missReasonsSchema.parse(reasons);
  if (!profile.ratings.some((rating) => rating.gameId === gameId)) {
    throw new Error(`There is no rating for ${gameId} to explain`);
  }

  const overrides = new Map(
    profile.overrides.map((o) => [`${o.gameId}/${o.factorId}`, o] as const),
  );
  for (const reason of checked) {
    if (reason.kind !== 'factor') continue;
    const current = levels.get(gameId)?.get(reason.factorId)?.level ?? 0;
    const level = stepLevel(current, reason.direction === 'stronger' ? 1 : -1);
    if (level === current) continue;
    const override: Override = { gameId, factorId: reason.factorId, level };
    overrides.set(`${gameId}/${reason.factorId}`, override);
  }

  return {
    ...profile,
    ratings: profile.ratings.map((rating) =>
      rating.gameId === gameId ? { ...rating, reasons: checked } : rating,
    ),
    overrides: [...overrides.values()],
  };
}

export interface FactorSuggestion {
  readonly idea: MissIdea;
  /** The games this reason explained, in rating order. */
  readonly gameIds: readonly GameId[];
}

/**
 * Reasons with no factor behind them that explained at least `suggestAfterGames` misses, most
 * frequent first, then in the ideas' own order.
 */
export function suggestFactors(profile: Profile): FactorSuggestion[] {
  const gamesByIdea = new Map<MissIdea, GameId[]>();
  for (const rating of profile.ratings) {
    for (const reason of rating.reasons ?? []) {
      if (reason.kind !== 'idea') continue;
      gamesByIdea.set(reason.idea, [...(gamesByIdea.get(reason.idea) ?? []), rating.gameId]);
    }
  }
  return missIdeaSchema.options
    .flatMap((idea) => {
      const gameIds = gamesByIdea.get(idea) ?? [];
      return gameIds.length >= missRules.suggestAfterGames ? [{ idea, gameIds }] : [];
    })
    .sort((a, b) => b.gameIds.length - a.gameIds.length);
}

function stepLevel(level: FactorLevel, step: 1 | -1): FactorLevel {
  const next = Math.min(3, Math.max(0, level + step));
  return next === 0 || next === 1 || next === 2 || next === 3 ? next : level;
}
