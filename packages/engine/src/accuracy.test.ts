// Why this file exists: the accuracy floor. CI fails if the engine gets less right on the
// owner's sheet than it does today, and the check itself is proven never to grade a game with
// its own rating (rule 41).
import { builtInFactors, emptyProfile, gameIdSchema, ruleFactors } from '@game-compass/model';
import { sheetCatalog, sheetProfile } from '@game-compass/sheet-data';
import { describe, expect, it } from 'vitest';
import { leaveOneOut } from './accuracy.ts';

/**
 * Floors only go up. Measured when the check was added: 36 of 49 bands (73%), 0.89 rating
 * points of average error. Lowering either needs a written reason in the PR.
 */
const floor = { exactBand: 36 / 49, averageError: 0.89 };

const report = leaveOneOut(sheetCatalog, sheetProfile, builtInFactors, ruleFactors);

describe('accuracy on the sheet', () => {
  it('stays at or above the floor', () => {
    expect(report.exactBand).toBeGreaterThanOrEqual(floor.exactBand);
    expect(report.averageError).toBeLessThanOrEqual(floor.averageError);
  });

  it('predicts every rated game except the one ruled out', () => {
    expect(report.games).toBe(49);
    expect(report.ruledOut).toBe(1);
    expect(report.predictions.some((p) => p.gameId === 'resident-evil-7')).toBe(false);
  });
});

describe('leave-one-out', () => {
  it('never lets a game’s own rating shape its prediction', () => {
    const skyrim = gameIdSchema.parse('skyrim');
    const changed = {
      ...sheetProfile,
      ratings: sheetProfile.ratings.map((r) => (r.gameId === skyrim ? { ...r, rating: 1 } : r)),
    };
    const predictionFor = (profile: typeof sheetProfile) =>
      leaveOneOut(sheetCatalog, profile, builtInFactors, ruleFactors).predictions.find(
        (p) => p.gameId === skyrim,
      )?.predicted;
    expect(predictionFor(changed)).toBe(predictionFor(sheetProfile));
  });

  it('uses the settings it is given instead of the profile’s', () => {
    const statedOnly = leaveOneOut(sheetCatalog, sheetProfile, builtInFactors, ruleFactors, {
      ratingsForEvenShare: 10000,
    });
    expect(statedOnly.predictions).not.toEqual(report.predictions);
  });

  it('reports nothing, without failing, when nothing is rated', () => {
    const empty = leaveOneOut(sheetCatalog, emptyProfile(), builtInFactors, ruleFactors);
    expect(empty).toMatchObject({ games: 0, ruledOut: 0, exactBand: 0, averageError: 0 });
  });
});
