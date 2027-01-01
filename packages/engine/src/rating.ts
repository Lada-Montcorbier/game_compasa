// Why this file exists: players think in ratings out of 10, the engine in points. This turns one
// into the other: the average of two lines, one through the band anchors and one matched to the
// spread of the player's own ratings. Measured leave-one-out on the owner's 49 games it tied the
// anchors alone on bands (73%) with a smaller average error (0.90 against 1.00 rating points);
// see decision 0009.
import type { RuleSettings } from '@game-compass/model';

export type Band = 'loved' | 'liked' | 'mixed' | 'disliked';

export interface Rating {
  /** 1–10 in half points: what the player sees. */
  readonly value: number;
  readonly band: Band;
  /** The range for early-access and unreleased games; equal to `value` otherwise. */
  readonly low: number;
  readonly high: number;
}

/** What was learned from the player's ratings; empty while there are too few to fit. */
export interface RatingScale {
  readonly spread?: {
    readonly pointsMean: number;
    readonly pointsDeviation: number;
    readonly ratingMean: number;
    readonly ratingDeviation: number;
  };
}

/** Below this, a spread measured from the ratings is too unsteady to trust. */
export const minimumRatingsToFit = 10;

export function fitRatingScale(
  pairs: readonly { readonly points: number; readonly rating: number }[],
): RatingScale {
  if (pairs.length < minimumRatingsToFit) return {};
  const points = meanAndDeviation(pairs.map((pair) => pair.points));
  const ratings = meanAndDeviation(pairs.map((pair) => pair.rating));
  if (points.deviation === 0) return {};
  return {
    spread: {
      pointsMean: points.mean,
      pointsDeviation: points.deviation,
      ratingMean: ratings.mean,
      ratingDeviation: ratings.deviation,
    },
  };
}

/** The rating before rounding: used for ranges so rounding happens once, at the end. */
export function pointsToRating(points: number, scale: RatingScale, settings: RuleSettings): number {
  const anchored = throughAnchors(points, settings);
  const { spread } = scale;
  if (spread === undefined) return anchored;
  const matched =
    spread.ratingMean +
    ((points - spread.pointsMean) * spread.ratingDeviation) / spread.pointsDeviation;
  return (anchored + matched) / 2;
}

export function rate(
  points: number,
  pointsSpread: number,
  scale: RatingScale,
  settings: RuleSettings,
): Rating {
  const value = toDisplayed(pointsToRating(points, scale, settings));
  return {
    value,
    // From the shown value, so a game shown as 8 is never called Liked.
    band: bandFor(value, settings),
    low: toDisplayed(pointsToRating(points - pointsSpread, scale, settings)),
    high: toDisplayed(pointsToRating(points + pointsSpread, scale, settings)),
  };
}

export function bandFor(rating: number, settings: RuleSettings): Band {
  if (rating >= settings.lovedFrom) return 'loved';
  if (rating >= settings.likedFrom) return 'liked';
  if (rating >= settings.mixedFrom) return 'mixed';
  return 'disliked';
}

/**
 * Straight lines through the anchors: the mixed and liked points land on their bands, the liked
 * and loved points on theirs, and each end carries on at its nearest segment's slope.
 */
function throughAnchors(points: number, settings: RuleSettings): number {
  if (points <= settings.likedFromPoints) {
    const slope =
      (settings.likedFrom - settings.mixedFrom) /
      (settings.likedFromPoints - settings.mixedFromPoints);
    return settings.mixedFrom + (points - settings.mixedFromPoints) * slope;
  }
  const slope =
    (settings.lovedFrom - settings.likedFrom) /
    (settings.lovedFromPoints - settings.likedFromPoints);
  return settings.likedFrom + (points - settings.likedFromPoints) * slope;
}

function toDisplayed(rating: number): number {
  return Math.min(10, Math.max(1, Math.round(rating * 2) / 2));
}

function meanAndDeviation(values: readonly number[]): { mean: number; deviation: number } {
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
  return { mean, deviation: Math.sqrt(variance) };
}
