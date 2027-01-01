// Why this file exists: "how often is the engine right?" must be answered honestly. Each rated
// game is predicted by an engine that learned without its rating (leave-one-out), so no game
// grades its own prediction. CI, the settings comparison and, later, the app all use this.
import {
  effectiveRuleSettings,
  resolveRuleSettings,
  type Catalog,
  type Factor,
  type GameId,
  type Profile,
  type RuleFactors,
  type RuleSettingOverrides,
} from '@game-compass/model';
import { levelsByGame } from './game-levels.ts';
import { learnWeights } from './learning.ts';
import { bandFor, fitRatingScale, rate, type Band } from './rating.ts';
import { scoreWithWeights } from './score-catalog.ts';
import { usedWeights } from './weights.ts';

export interface Prediction {
  readonly gameId: GameId;
  readonly rated: number;
  readonly predicted: number;
  readonly ratedBand: Band;
  readonly predictedBand: Band;
}

export interface AccuracyReport {
  /** Rated games that were predicted; ruled-out games have no rating to compare. */
  readonly games: number;
  readonly ruledOut: number;
  /** Shares from 0 to 1. */
  readonly exactBand: number;
  readonly withinOneBand: number;
  /** In rating points. */
  readonly averageError: number;
  readonly predictions: readonly Prediction[];
}

const bandOrder: readonly Band[] = ['disliked', 'mixed', 'liked', 'loved'];

/**
 * Leave-one-out over every rated game. `settings`, when given, replaces every setting the
 * profile would use, so the comparison and self-tuning can try alternatives without editing it.
 */
export function leaveOneOut(
  catalog: Catalog,
  profile: Profile,
  factors: readonly Factor[],
  ruleFactors: RuleFactors,
  settings?: RuleSettingOverrides,
): AccuracyReport {
  const resolved =
    settings === undefined ? effectiveRuleSettings(profile) : resolveRuleSettings(settings);
  const levels = levelsByGame(catalog, profile, factors);
  const predictions: Prediction[] = [];
  let ruledOut = 0;

  for (const heldOut of profile.ratings) {
    const training: Profile = {
      ...profile,
      ratings: profile.ratings.filter((r) => r.gameId !== heldOut.gameId),
    };
    const learned = learnWeights(training, levels, factors, resolved);
    const weights = usedWeights(training, learned, factors, resolved);
    const scores = scoreWithWeights({
      catalog,
      profile: training,
      factors,
      ruleFactors,
      levels,
      weights,
      settings: resolved,
    });

    const target = scores.get(heldOut.gameId);
    if (target?.kind !== 'scored') {
      ruledOut += 1;
      continue;
    }
    const scale = fitRatingScale(
      training.ratings.flatMap((rating) => {
        const score = scores.get(rating.gameId);
        return score?.kind === 'scored' ? [{ points: score.points, rating: rating.rating }] : [];
      }),
    );
    const predicted = rate(target.points, 0, scale, resolved);
    predictions.push({
      gameId: heldOut.gameId,
      rated: heldOut.rating,
      predicted: predicted.value,
      ratedBand: bandFor(heldOut.rating, resolved),
      predictedBand: predicted.band,
    });
  }

  const count = predictions.length;
  const share = (test: (p: Prediction) => boolean) =>
    count === 0 ? 0 : predictions.filter(test).length / count;
  const bandGap = (p: Prediction) =>
    Math.abs(bandOrder.indexOf(p.ratedBand) - bandOrder.indexOf(p.predictedBand));
  return {
    games: count,
    ruledOut,
    exactBand: share((p) => p.ratedBand === p.predictedBand),
    withinOneBand: share((p) => bandGap(p) <= 1),
    averageError:
      count === 0
        ? 0
        : predictions.reduce((sum, p) => sum + Math.abs(p.predicted - p.rated), 0) / count,
    predictions,
  };
}
