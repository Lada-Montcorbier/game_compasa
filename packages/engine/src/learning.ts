// Why this file exists: a player's stated weights are a guess at their taste; their ratings are
// evidence. This learns, from the ratings alone, how much each factor moved them, using the same
// ridge regression as the sheet so the first version reproduces it.
import type { Factor, FactorId, GameId, Profile, RuleSettings } from '@game-compass/model';
import { levelStrength, type GameLevels } from './game-levels.ts';
import { solveLinearSystem } from './linear-solve.ts';

/**
 * How many score points each factor is worth according to the ratings, at full strength. Zero
 * for every factor when there are too few ratings to learn from.
 */
export type LearnedWeights = ReadonlyMap<FactorId, number>;

/** Centring needs at least two ratings; with fewer there is nothing to learn from. */
const minimumRatings = 2;

/**
 * Ridge regression of ratings on factor strengths: centre both, then solve
 * (XᵀX + caution · I) · effect = Xᵀy. The caution pulls every effect towards zero, which protects
 * against reading too much into a few dozen games, and guarantees a single solution.
 */
export function learnWeights(
  profile: Profile,
  levels: ReadonlyMap<GameId, GameLevels>,
  factors: readonly Factor[],
  settings: RuleSettings,
): LearnedWeights {
  const examples = profile.ratings.flatMap((rating) => {
    const gameLevels = levels.get(rating.gameId);
    if (gameLevels === undefined) return [];
    const strengths = factors.map((factor) => {
      const level = gameLevels.get(factor.id)?.level;
      return level === undefined ? 0 : levelStrength(level);
    });
    return [{ strengths, rating: rating.rating }];
  });
  if (examples.length < minimumRatings) {
    return new Map(factors.map((factor) => [factor.id, 0]));
  }

  const count = examples.length;
  const mean = (values: readonly number[]) => values.reduce((sum, v) => sum + v, 0) / count;
  const meanStrength = factors.map((_, j) => mean(examples.map((e) => e.strengths[j] ?? 0)));
  const meanRating = mean(examples.map((e) => e.rating));
  const centred = examples.map((e) => ({
    strengths: e.strengths.map((s, j) => s - (meanStrength[j] ?? 0)),
    rating: e.rating - meanRating,
  }));

  const normal = factors.map((_, i) =>
    factors.map((__, j) => {
      const cross = centred.reduce(
        (sum, e) => sum + (e.strengths[i] ?? 0) * (e.strengths[j] ?? 0),
        0,
      );
      return i === j ? cross + settings.learningCaution : cross;
    }),
  );
  const target = factors.map((_, i) =>
    centred.reduce((sum, e) => sum + (e.strengths[i] ?? 0) * e.rating, 0),
  );
  const effects = solveLinearSystem(normal, target);

  return new Map(
    factors.map((factor, i) => [factor.id, (effects[i] ?? 0) * settings.pointsPerRatingPoint]),
  );
}
