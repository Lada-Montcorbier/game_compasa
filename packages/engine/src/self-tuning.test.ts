// Why this file exists: proves self-tuning switches only on a clear win, never touches the
// player's own settings, and gives the same answer every time (rule 41).
import {
  builtInFactors,
  effectiveRuleSettings,
  emptyProfile,
  gameIdSchema,
  ruleFactors,
  type Profile,
} from '@game-compass/model';
import { sheetCatalog, sheetFactorIds, sheetProfile } from '@game-compass/sheet-data';
import { describe, expect, it } from 'vitest';
import type { AccuracyReport, Prediction } from './accuracy.ts';
import { chooseTuning, tuneSettings } from './self-tuning.ts';

/** A report with `hits` of `games` bands right and the given average error. */
function report(games: number, hits: number, averageError: number): AccuracyReport {
  const predictions: Prediction[] = Array.from({ length: games }, (_, i) => ({
    gameId: gameIdSchema.parse(`game-${String(i)}`),
    rated: 8,
    predicted: 8,
    ratedBand: 'loved',
    predictedBand: i < hits ? 'loved' : 'liked',
  }));
  return {
    games,
    ruledOut: 0,
    exactBand: hits / games,
    withinOneBand: 1,
    averageError,
    predictions,
  };
}
const candidate = (id: string, r: AccuracyReport) => ({ id, report: r });

describe('chooseTuning', () => {
  const current = report(49, 36, 0.89);

  it('ignores a win of two games', () => {
    expect(chooseTuning(current, [candidate('a', report(49, 38, 0.8))])).toBeUndefined();
  });

  it('takes a win of three games that is also 5% of the games', () => {
    expect(chooseTuning(current, [candidate('a', report(49, 39, 0.89))])?.id).toBe('a');
  });

  it('ignores three games when they are under 5% of many', () => {
    const many = report(200, 150, 0.89);
    expect(chooseTuning(many, [candidate('a', report(200, 153, 0.8))])).toBeUndefined();
  });

  it('ignores a win that makes the average error worse', () => {
    expect(chooseTuning(current, [candidate('a', report(49, 40, 0.95))])).toBeUndefined();
  });

  it('prefers more bands, then the smaller error, then the earlier candidate', () => {
    const picks = [
      candidate('first', report(49, 39, 0.85)),
      candidate('same', report(49, 39, 0.85)),
      candidate('closer', report(49, 39, 0.8)),
      candidate('more', report(49, 40, 0.89)),
    ];
    expect(chooseTuning(current, picks)?.id).toBe('more');
    expect(chooseTuning(current, picks.slice(0, 3))?.id).toBe('closer');
    expect(chooseTuning(current, picks.slice(0, 2))?.id).toBe('first');
  });
});

describe('tuneSettings', () => {
  // On the sheet's own 36 factors, whose behaviour these cases were measured on.
  const sheetFactors = builtInFactors.filter((factor) => sheetFactorIds.has(factor.id));
  const tune = (profile: Profile) => tuneSettings(sheetCatalog, profile, sheetFactors, ruleFactors);

  it('waits for 30 ratings', () => {
    const few = { ...sheetProfile, ratings: sheetProfile.ratings.slice(0, 29) };
    expect(tune(few)).toEqual({ kind: 'too-few-ratings', ratingCount: 29 });
    expect(tune(emptyProfile())).toEqual({ kind: 'too-few-ratings', ratingCount: 0 });
  });

  it('keeps the settings as built on the sheet: no candidate wins clearly', () => {
    expect(tune(sheetProfile).kind).toBe('keep');
  });

  it('switches away from a clearly worse setting, and says what to store', () => {
    const learningRunsAway = {
      ...sheetProfile,
      tunedSettings: { settings: { ratingsForEvenShare: 1 }, ratingCount: 50 },
    };
    const decision = tune(learningRunsAway);
    expect(decision).toMatchObject({
      kind: 'switch',
      candidateId: 'learning-faster',
      settings: { ratingsForEvenShare: 16 },
    });
  });

  it('never tries to change a setting the player chose', () => {
    const chosen = {
      ...sheetProfile,
      ruleSettings: { ratingsForEvenShare: 1 },
    };
    // The same bad setting as above, but the player's own: no candidate may replace it.
    expect(tune(chosen).kind).toBe('keep');
  });

  it('gives the same answer every time', () => {
    expect(tune(sheetProfile)).toEqual(tune(sheetProfile));
  });
});

describe('effectiveRuleSettings', () => {
  it('takes the player’s own setting over a tuned one, and a tuned one over the default', () => {
    const profile = {
      ...emptyProfile(),
      tunedSettings: { settings: { learningCaution: 10, playsLikeBonus: 30 }, ratingCount: 40 },
      ruleSettings: { learningCaution: 5 },
    };
    const settings = effectiveRuleSettings(profile);
    expect([settings.learningCaution, settings.playsLikeBonus, settings.moodBonus]).toEqual([
      5, 30, 10,
    ]);
  });
});
