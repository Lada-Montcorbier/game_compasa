// Why this file exists: proves the engine learns the same weights as the sheet from the same 50
// ratings, and checks levels, blending and the edge cases on their own (rule 41).
import {
  builtInFactors,
  catalogSchema,
  emptyProfile,
  factorIdSchema,
  gameIdSchema,
  profileSchema,
  resolveRuleSettings,
} from '@game-compass/model';
import {
  sheetCatalog,
  sheetExpected,
  sheetFactorIds,
  sheetProfile,
} from '@game-compass/sheet-data';
import { describe, expect, it } from 'vitest';
import { levelsByGame, levelStrength } from './game-levels.ts';
import { learnWeights } from './learning.ts';
import { blendWeight, learnedShareFor, usedWeights } from './weights.ts';

const settings = resolveRuleSettings(sheetProfile.ruleSettings);
/** The sheet's own 36 factors: it never knew the ones added since. */
const sheetFactors = builtInFactors.filter((factor) => sheetFactorIds.has(factor.id));
const sheetLevels = levelsByGame(sheetCatalog, sheetProfile, sheetFactors);
const learned = learnWeights(sheetProfile, sheetLevels, sheetFactors, settings);
const used = usedWeights(sheetProfile, learned, sheetFactors, settings);
const id = (value: string) => factorIdSchema.parse(value);

describe('parity with the sheet', () => {
  // The sheet rounds each learned weight to 0.1, then rounds the blend again; the engine keeps
  // full precision, so it may differ by up to those two roundings.
  it.each(sheetExpected.weights)('learns $factorId as the sheet did', (expected) => {
    expect(
      Math.abs((learned.get(expected.factorId) ?? NaN) - expected.learned),
    ).toBeLessThanOrEqual(0.05);
    expect(
      Math.abs((used.factors.get(expected.factorId) ?? NaN) - expected.used),
    ).toBeLessThanOrEqual(0.1);
  });

  it('gives the protagonist variants the sheet’s weights for custom heroine and fixed male lead', () => {
    const expected = (factorId: string) =>
      sheetExpected.weights.find((w) => w.factorId === factorId)?.used ?? NaN;
    const female = used.variants.get(id('custom-character'))?.get('female') ?? NaN;
    const maleLead = used.variants.get(id('fixed-protagonist'))?.get('male-lead') ?? NaN;
    expect(Math.abs(female - expected('custom-character'))).toBeLessThanOrEqual(0.1);
    expect(Math.abs(maleLead - expected('fixed-protagonist'))).toBeLessThanOrEqual(0.1);
  });
});

describe('levelsByGame', () => {
  const catalog = catalogSchema.parse({
    games: [{ id: 'valheim', title: 'Valheim', status: 'early-access' }],
    values: [
      { gameId: 'valheim', factorId: 'dark-tone', level: 1, source: 'manual', confidence: 1 },
      { gameId: 'valheim', factorId: 'own-aesthetic', level: 3, source: 'manual', confidence: 1 },
      {
        gameId: 'valheim',
        factorId: 'custom-character',
        level: 2,
        variants: ['female', 'male'],
        source: 'manual',
        confidence: 1,
      },
    ],
  });
  const profile = profileSchema.parse({
    ...emptyProfile(),
    overrides: [
      { gameId: 'valheim', factorId: 'dark-tone', level: 3 },
      { gameId: 'valheim', factorId: 'custom-character', level: 3 },
    ],
  });
  const valheim = levelsByGame(catalog, profile, builtInFactors).get(gameIdSchema.parse('valheim'));

  it('lets the player’s override win and keeps the catalog’s variants', () => {
    expect(valheim?.get(id('dark-tone'))).toEqual({ level: 3 });
    expect(valheim?.get(id('custom-character'))).toEqual({
      level: 3,
      variants: ['female', 'male'],
    });
  });

  it('ignores a catalog level for a personal factor', () => {
    expect(valheim?.has(id('own-aesthetic'))).toBe(false);
  });

  it('counts level 2 as the full weight and level 3 as one and a half', () => {
    expect([0, 1, 2, 3].map((level) => levelStrength(level as 0 | 1 | 2 | 3))).toEqual([
      0, 0.5, 1, 1.5,
    ]);
  });
});

describe('learnWeights', () => {
  it('learns nothing from fewer than two ratings', () => {
    const one = { ...sheetProfile, ratings: sheetProfile.ratings.slice(0, 1) };
    const result = learnWeights(one, sheetLevels, sheetFactors, settings);
    expect([...result.values()].every((w) => w === 0)).toBe(true);
    expect(result.size).toBe(sheetFactors.length);
  });

  it('pulls learned weights towards zero as caution rises', () => {
    const size = (caution: number) => {
      const result = learnWeights(sheetProfile, sheetLevels, sheetFactors, {
        ...settings,
        learningCaution: caution,
      });
      return [...result.values()].reduce((sum, w) => sum + Math.abs(w), 0);
    };
    expect(size(20)).toBeLessThan(size(3));
  });

  it('gives the same answer every time and leaves the profile unchanged', () => {
    const before = JSON.stringify(sheetProfile);
    const again = learnWeights(sheetProfile, sheetLevels, sheetFactors, settings);
    expect([...again]).toEqual([...learned]);
    expect(JSON.stringify(sheetProfile)).toBe(before);
  });
});

describe('blendWeight', () => {
  it('blends stated and learned by the learned share', () => {
    expect(blendWeight(10, 20, 0.5)).toBe(15);
    expect(blendWeight(10, 20, 0)).toBe(10);
  });

  it('never lets learning flip a stated weight’s sign', () => {
    expect(blendWeight(10, -8, 0.5)).toBe(5);
    expect(blendWeight(-10, 8, 0.5)).toBe(-5);
  });

  it('lets an unweighted factor take learning either way', () => {
    expect(blendWeight(0, -6, 0.5)).toBe(-3);
    expect(blendWeight(0, 6, 0.5)).toBe(3);
  });
});

describe('learnedShareFor', () => {
  it('grows with ratings: none at first, half at 50, 80% at 200', () => {
    expect([0, 10, 50, 200].map((n) => learnedShareFor(n, settings))).toEqual([0, 1 / 6, 0.5, 0.8]);
  });

  it('never lets learning count fully', () => {
    expect(learnedShareFor(100_000, settings)).toBeLessThan(1);
  });

  it('keeps a new player close to their own weights', () => {
    const five = { ...sheetProfile, ratings: sheetProfile.ratings.slice(0, 5) };
    const fewLearned = learnWeights(five, sheetLevels, sheetFactors, settings);
    const fewUsed = usedWeights(five, fewLearned, sheetFactors, settings);
    const drift = (weights: typeof used) =>
      sheetFactors.reduce(
        (sum, f) =>
          sum + Math.abs((weights.factors.get(f.id) ?? 0) - (sheetProfile.weights[f.id] ?? 0)),
        0,
      );
    expect(drift(fewUsed)).toBeLessThan(drift(used));
  });
});
