// Why this file exists: the phase 1 gate. The engine must score every game in the owner's sheet
// as the sheet did, so later changes are measured from a known start. Scoring is checked twice:
// with the sheet's own rounded weights (the rules alone), and end to end with learned weights.
import {
  builtInFactors,
  factorIdSchema,
  resolveRuleSettings,
  ruleFactors,
  type FactorId,
} from '@game-compass/model';
import {
  sheetCatalog,
  sheetExpected,
  sheetFactorIds,
  sheetProfile,
} from '@game-compass/sheet-data';
import { describe, expect, it } from 'vitest';
import { levelsByGame } from './game-levels.ts';
import { scoreCatalog, scoreWithWeights } from './score-catalog.ts';
import type { GameScore } from './score-types.ts';
import type { UsedWeights } from './weights.ts';

/** The sheet's own 36 factors: it never knew the ones added since. */
const sheetFactors = builtInFactors.filter((factor) => sheetFactorIds.has(factor.id));

const pointsOf = (score: GameScore | undefined) => (score?.kind === 'scored' ? score.points : NaN);

/** The sheet's own used weights. Its heroine and male-lead columns are today's variants. */
function sheetWeights(): UsedWeights {
  const used = new Map<FactorId, number>(sheetExpected.weights.map((w) => [w.factorId, w.used]));
  const variant = (factorId: string, variantId: string) => {
    const id = factorIdSchema.parse(factorId);
    return [id, new Map([[variantId, used.get(id) ?? NaN]])] as const;
  };
  return {
    factors: used,
    variants: new Map([
      variant('custom-character', 'female'),
      variant('fixed-protagonist', 'male-lead'),
    ]),
  };
}

const ruleOnly = scoreWithWeights({
  catalog: sheetCatalog,
  profile: sheetProfile,
  factors: sheetFactors,
  ruleFactors,
  levels: levelsByGame(sheetCatalog, sheetProfile, sheetFactors),
  weights: sheetWeights(),
  settings: resolveRuleSettings(sheetProfile.ruleSettings),
});
const endToEnd = scoreCatalog(sheetCatalog, sheetProfile, sheetFactors, ruleFactors).scores;

describe('parity with the sheet', () => {
  it('scores every game the sheet scored', () => {
    expect(ruleOnly.size).toBe(sheetExpected.scores.length);
    expect(endToEnd.size).toBe(sheetExpected.scores.length);
  });

  it.each(sheetExpected.scores)('rules: $gameId as the sheet did', ({ gameId, points }) => {
    const score = ruleOnly.get(gameId);
    if (points === 'ruled-out') {
      expect(score?.kind).toBe('ruled-out');
      return;
    }
    // The sheet rounds each score to 0.1.
    expect(Math.abs(pointsOf(score) - points)).toBeLessThanOrEqual(0.051);
  });

  it.each(sheetExpected.scores)(
    'end to end: $gameId within the sheet’s rounding',
    ({ gameId, points }) => {
      const score = endToEnd.get(gameId);
      if (points === 'ruled-out') {
        expect(score?.kind).toBe('ruled-out');
        return;
      }
      // The sheet also rounds every learned and blended weight to 0.1; across up to a dozen
      // factors at 1.5× strength that adds up to a few tenths.
      expect(Math.abs(pointsOf(score) - points)).toBeLessThanOrEqual(0.5);
    },
  );
});
