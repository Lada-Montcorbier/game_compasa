// Why this file exists: the weights scoring actually uses are a blend of what the player said and
// what their ratings showed, with learning counting more as ratings pile up. The blend, its share
// and the rule that learning may soften a stated weight but never flip it live here once, for
// factors and variants alike.
import type { Factor, FactorId, Profile, RuleSettings } from '@game-compass/model';
import type { LearnedWeights } from './learning.ts';

export interface UsedWeights {
  /** Every factor's weight; a factor the player never weighted starts from 0. */
  readonly factors: ReadonlyMap<FactorId, number>;
  /** Only variants the player weighted; any other variant uses its factor's weight. */
  readonly variants: ReadonlyMap<FactorId, ReadonlyMap<string, number>>;
}

/**
 * (1 − share) · stated + share · learned, where a learned weight against the stated sign counts
 * as 0. An unweighted factor (stated 0) takes the learned weight's share either way.
 */
export function blendWeight(stated: number, learned: number, share: number): number {
  const kept = stated > 0 ? Math.max(0, learned) : stated < 0 ? Math.min(0, learned) : learned;
  return (1 - share) * stated + share * kept;
}

/**
 * How much learning counts: nothing before the first rating, more with every one, never all.
 * A player's guess is worth most while there is little evidence against it.
 */
export function learnedShareFor(ratingCount: number, settings: RuleSettings): number {
  return ratingCount / (ratingCount + settings.ratingsForEvenShare);
}

export function usedWeights(
  profile: Profile,
  learned: LearnedWeights,
  factors: readonly Factor[],
  settings: RuleSettings,
): UsedWeights {
  const share = learnedShareFor(profile.ratings.length, settings);
  const learnedFor = (id: FactorId) => learned.get(id) ?? 0;

  const factorWeights = new Map(
    factors.map((factor) => [
      factor.id,
      blendWeight(profile.weights[factor.id] ?? 0, learnedFor(factor.id), share),
    ]),
  );
  const variantWeights = new Map(
    factors.flatMap((factor) => {
      const stated = profile.variantWeights?.[factor.id];
      if (stated === undefined) return [];
      const blended = new Map(
        Object.entries(stated).map(([variant, weight]) => [
          variant,
          blendWeight(weight, learnedFor(factor.id), share),
        ]),
      );
      return [[factor.id, blended] as const];
    }),
  );
  return { factors: factorWeights, variants: variantWeights };
}
