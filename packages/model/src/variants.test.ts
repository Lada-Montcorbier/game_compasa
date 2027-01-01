// Why this file exists: proves factor variants accept what they should and refuse links to
// variants a factor doesn't define, in the catalog and in a profile (rule 41).
import { describe, expect, it } from 'vitest';
import {
  builtInFactors,
  catalogSchema,
  emptyProfile,
  factorListSchema,
  findCatalogProblems,
  findProfileProblems,
  loadProfile,
  profileSchema,
} from './index.ts';

const games = [{ id: 'bellwright', title: 'Bellwright', status: 'early-access' }];
const level = (factorId: string, variants?: string[]) => ({
  gameId: 'bellwright',
  factorId,
  level: 2,
  source: 'manual',
  confidence: 1,
  ...(variants === undefined ? {} : { variants }),
});

describe('factor variants', () => {
  it('are defined on the two protagonist factors only', () => {
    const withVariants = builtInFactors
      .filter((factor) => factor.variants !== undefined)
      .map((factor) => [factor.id, factor.variants?.map((variant) => variant.id)]);
    expect(withVariants).toEqual([
      ['custom-character', ['female', 'male']],
      ['fixed-protagonist', ['female-lead', 'male-lead']],
    ]);
  });

  it('refuse a factor with one variant or a repeated variant id', () => {
    const base = builtInFactors[0];
    const one = [{ ...base, variants: [{ id: 'female', name: 'Female' }] }];
    const twice = [
      {
        ...base,
        variants: [
          { id: 'female', name: 'Female' },
          { id: 'female', name: 'Woman' },
        ],
      },
    ];
    expect(factorListSchema.safeParse(one).success).toBe(false);
    expect(factorListSchema.safeParse(twice).success).toBe(false);
  });

  it('let a game level name the variants it offers, once each', () => {
    expect(
      catalogSchema.safeParse({ games, values: [level('custom-character', ['female', 'male'])] })
        .success,
    ).toBe(true);
    expect(
      catalogSchema.safeParse({ games, values: [level('custom-character', ['female', 'female'])] })
        .success,
    ).toBe(false);
    expect(
      catalogSchema.safeParse({ games, values: [level('custom-character', [])] }).success,
    ).toBe(false);
  });

  it('report a catalog variant the factor does not define', () => {
    const catalog = catalogSchema.parse({
      games,
      values: [level('custom-character', ['robot']), level('dark-tone', ['female'])],
    });
    expect(findCatalogProblems(catalog, builtInFactors).map((p) => p.message)).toEqual([
      'custom-character has no variant robot',
      'dark-tone has no variant female',
    ]);
  });

  it('report a variant weight for an unknown factor or variant', () => {
    const catalog = catalogSchema.parse({ games, values: [] });
    const profile = profileSchema.parse({
      ...emptyProfile(),
      variantWeights: { 'custom-character': { female: 15, robot: 3 }, jetpacks: { red: 1 } },
    });
    expect(findProfileProblems(profile, catalog, builtInFactors)).toEqual([
      {
        where: 'variantWeights.custom-character',
        message: 'custom-character has no variant robot',
      },
      { where: 'variantWeights.jetpacks', message: 'Unknown factor jetpacks' },
    ]);
  });

  it('keep loading profiles saved before variants existed', () => {
    expect(loadProfile(emptyProfile())).toMatchObject({ ok: true });
    expect(emptyProfile()).not.toHaveProperty('variantWeights');
  });
});
