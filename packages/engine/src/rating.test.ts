// Why this file exists: checks how points become a rating out of 10, at the anchors, at the
// ends of the scale and for ranges, with and without enough ratings to fit (rule 41).
import {
  builtInFactors,
  gameIdSchema,
  resolveRuleSettings,
  ruleFactors,
} from '@game-compass/model';
import { sheetCatalog, sheetProfile } from '@game-compass/sheet-data';
import { describe, expect, it } from 'vitest';
import { bandFor, fitRatingScale, minimumRatingsToFit, pointsToRating, rate } from './rating.ts';
import { scoreCatalog } from './score-catalog.ts';

const settings = resolveRuleSettings({});
const anchorsOnly = fitRatingScale([]);

describe('with too few ratings to fit', () => {
  it('lands the anchor points on their bands', () => {
    expect([68, 20, 12].map((p) => pointsToRating(p, anchorsOnly, settings))).toEqual([8, 6, 4]);
  });

  it('carries on past each end at its nearest segment’s slope', () => {
    expect(pointsToRating(116, anchorsOnly, settings)).toBe(10);
    expect(pointsToRating(4, anchorsOnly, settings)).toBe(2);
  });

  it('fits nothing below the minimum, or when every game scored the same', () => {
    const nine = Array.from({ length: minimumRatingsToFit - 1 }, (_, i) => ({
      points: i,
      rating: i,
    }));
    const flat = Array.from({ length: minimumRatingsToFit }, (_, i) => ({ points: 5, rating: i }));
    expect(fitRatingScale(nine)).toEqual({});
    expect(fitRatingScale(flat)).toEqual({});
  });
});

describe('with enough ratings', () => {
  const pairs = Array.from({ length: 20 }, (_, i) => ({ points: i * 5, rating: 2 + i * 0.4 }));
  const scale = fitRatingScale(pairs);

  it('averages the anchor line with the line matched to the player’s spread', () => {
    const mean = scale.spread?.pointsMean ?? NaN;
    const ratingMean = scale.spread?.ratingMean ?? NaN;
    const expected = (pointsToRating(mean, anchorsOnly, settings) + ratingMean) / 2;
    expect(pointsToRating(mean, scale, settings)).toBeCloseTo(expected, 10);
  });
});

describe('rate', () => {
  it('shows half points only, between 1 and 10', () => {
    expect(rate(500, 0, anchorsOnly, settings).value).toBe(10);
    expect(rate(-500, 0, anchorsOnly, settings).value).toBe(1);
    expect(rate(30, 0, anchorsOnly, settings).value % 0.5).toBe(0);
  });

  it('takes the band from the shown value, so a shown 8 is always Loved', () => {
    // 63.2 points is 7.8 before rounding, 8 once shown.
    expect(pointsToRating(63.2, anchorsOnly, settings)).toBeCloseTo(7.8, 10);
    expect(rate(63.2, 0, anchorsOnly, settings)).toMatchObject({ value: 8, band: 'loved' });
  });

  it('gives a range for uncertain games and none for released ones', () => {
    expect(rate(44, 0, anchorsOnly, settings)).toEqual({
      value: 7,
      band: 'liked',
      low: 7,
      high: 7,
    });
    expect(rate(44, 24, anchorsOnly, settings)).toMatchObject({ low: 6, high: 8 });
  });

  it('names every band at its threshold', () => {
    expect([8, 7.5, 6, 5.5, 4, 3.5].map((r) => bandFor(r, settings))).toEqual([
      'loved',
      'liked',
      'liked',
      'mixed',
      'mixed',
      'disliked',
    ]);
  });
});

describe('ratings on the sheet', () => {
  const result = scoreCatalog(sheetCatalog, sheetProfile, builtInFactors, ruleFactors);

  it('rates every game that isn’t ruled out, and fits on the player’s ratings', () => {
    const scored = [...result.scores.values()].filter((s) => s.kind === 'scored');
    expect(result.ratings.size).toBe(scored.length);
    expect(result.ratings.has(gameIdSchema.parse('resident-evil-7'))).toBe(false);
    expect(result.scale.spread).toBeDefined();
  });

  it('gives early-access Bellwright a range around its rating', () => {
    const bellwright = result.ratings.get(gameIdSchema.parse('bellwright'));
    expect(bellwright?.low).toBeLessThan(bellwright?.high ?? NaN);
    expect(bellwright?.value).toBeGreaterThanOrEqual(bellwright?.low ?? NaN);
  });
});
