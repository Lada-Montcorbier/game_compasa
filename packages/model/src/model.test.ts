// Why this file exists: proves the model accepts what it should, refuses what it shouldn't, and
// that the built-in registry and rule settings stay consistent as they grow (rule 41).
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
  ratingValueSchema,
  resolveRuleSettings,
  ruleFactors,
  ruleSettingDefinitions,
  ruleSettingOverridesSchema,
  type Catalog,
} from './index.ts';

const catalog: Catalog = catalogSchema.parse({
  games: [
    { id: 'bellwright', title: 'Bellwright', status: 'early-access', releaseDate: '2024-04-23' },
    { id: 'valheim', title: 'Valheim', status: 'early-access' },
  ],
  values: [
    {
      gameId: 'bellwright',
      factorId: 'survival-building',
      level: 3,
      source: 'sheet-import',
      confidence: 1,
    },
  ],
});

describe('built-in registry', () => {
  it('holds the sheet’s 36 factors and the 2 added since, each id once', () => {
    expect(builtInFactors).toHaveLength(38);
    expect(new Set(builtInFactors.map((factor) => factor.id)).size).toBe(38);
  });

  it('marks only taste-bound factors as personal', () => {
    const personal = builtInFactors
      .filter((factor) => factor.valueScope === 'personal')
      .map((f) => f.id);
    expect(personal).toEqual(['comfortable-combat', 'own-aesthetic', 'disliked-combat']);
  });

  it('refuses a duplicate factor id', () => {
    const first = builtInFactors[0];
    expect(first).toBeDefined();
    expect(factorListSchema.safeParse([first, first]).success).toBe(false);
  });

  it('refuses an id that is not a lowercase slug', () => {
    const result = factorListSchema.safeParse([{ ...builtInFactors[0], id: 'Free Form' }]);
    expect(result.success).toBe(false);
  });
});

describe('catalog', () => {
  it('refuses a level outside 0–3', () => {
    const values = [
      { gameId: 'valheim', factorId: 'dark-tone', level: 4, source: 'manual', confidence: 1 },
    ];
    expect(catalogSchema.safeParse({ games: catalog.games, values }).success).toBe(false);
  });

  it('refuses a value for a game it does not list, and two levels for one pair', () => {
    const value = {
      gameId: 'bellwright',
      factorId: 'dark-tone',
      level: 1,
      source: 'manual',
      confidence: 1,
    };
    const unknown = { ...value, gameId: 'skyrim' };
    expect(catalogSchema.safeParse({ games: catalog.games, values: [unknown] }).success).toBe(
      false,
    );
    expect(catalogSchema.safeParse({ games: catalog.games, values: [value, value] }).success).toBe(
      false,
    );
  });

  it('refuses a source no code fills yet', () => {
    const values = [
      { gameId: 'valheim', factorId: 'dark-tone', level: 1, source: 'ai', confidence: 0.5 },
    ];
    expect(catalogSchema.safeParse({ games: catalog.games, values }).success).toBe(false);
  });

  it('reports unknown factors and personal factors stored as shared', () => {
    const withProblems = catalogSchema.parse({
      games: catalog.games,
      values: [
        { gameId: 'valheim', factorId: 'own-aesthetic', level: 2, source: 'manual', confidence: 1 },
        { gameId: 'valheim', factorId: 'jetpacks', level: 1, source: 'manual', confidence: 1 },
      ],
    });
    expect(findCatalogProblems(withProblems, builtInFactors).map((p) => p.where)).toEqual([
      'values.0',
      'values.1',
    ]);
    expect(findCatalogProblems(catalog, builtInFactors)).toEqual([]);
  });
});

describe('ratings', () => {
  it.each([1, 6.5, 10])('accepts %s', (value) => {
    expect(ratingValueSchema.safeParse(value).success).toBe(true);
  });

  it.each([0.5, 6.25, 10.5])('refuses %s', (value) => {
    expect(ratingValueSchema.safeParse(value).success).toBe(false);
  });
});

describe('profile', () => {
  const rated = {
    ...emptyProfile(),
    weights: { 'free-form-building': 10 },
    hardLines: ['slasher-horror'],
    ratings: [{ gameId: 'bellwright', rating: 8.5, ratedAt: '2026-12-30T18:00:00Z' }],
    shelf: [{ gameId: 'bellwright', status: 'playing' }],
  };

  it('accepts an empty profile and a filled one', () => {
    expect(profileSchema.safeParse(emptyProfile()).success).toBe(true);
    expect(profileSchema.safeParse(rated).success).toBe(true);
  });

  it('refuses a game rated twice or shelved twice', () => {
    const rating = rated.ratings[0];
    expect(profileSchema.safeParse({ ...rated, ratings: [rating, rating] }).success).toBe(false);
    expect(
      profileSchema.safeParse({ ...rated, shelf: [...rated.shelf, ...rated.shelf] }).success,
    ).toBe(false);
  });

  it('refuses a timestamp without a time zone', () => {
    const ratings = [{ gameId: 'bellwright', rating: 8, ratedAt: '2026-12-30T18:00:00' }];
    expect(profileSchema.safeParse({ ...rated, ratings }).success).toBe(false);
  });

  it('refuses fields it does not know, so typos are not silently kept', () => {
    expect(profileSchema.safeParse({ ...rated, wieghts: {} }).success).toBe(false);
  });

  it('reports links to games and factors that do not exist', () => {
    const profile = profileSchema.parse({
      ...rated,
      weights: { 'free-form-building': 10, jetpacks: 5 },
      shelf: [{ gameId: 'skyrim', status: 'played' }],
    });
    expect(findProfileProblems(profile, catalog, builtInFactors).map((p) => p.where)).toEqual([
      'weights.jetpacks',
      'shelf.0',
    ]);
  });
});

describe('rule settings', () => {
  it('fills every setting with its default when nothing is changed', () => {
    const resolved = resolveRuleSettings({});
    for (const [id, definition] of Object.entries(ruleSettingDefinitions)) {
      expect(resolved[id as keyof typeof resolved]).toBe(definition.default);
    }
  });

  it('keeps a changed value and refuses one outside its range', () => {
    expect(resolveRuleSettings({ moodBonus: 5 }).moodBonus).toBe(5);
    expect(ruleSettingOverridesSchema.safeParse({ moodBonus: 31 }).success).toBe(false);
    expect(ruleSettingOverridesSchema.safeParse({ exceptionalThreshold: 1.5 }).success).toBe(false);
  });

  it('refuses bands that overlap', () => {
    expect(ruleSettingOverridesSchema.safeParse({ likedFrom: 8 }).success).toBe(false);
    expect(ruleSettingOverridesSchema.safeParse({ likedFrom: 7 }).success).toBe(true);
    expect(ruleSettingOverridesSchema.safeParse({ likedFromPoints: 70 }).success).toBe(false);
    expect(ruleSettingOverridesSchema.safeParse({ likedFromPoints: 30 }).success).toBe(true);
  });

  it('refuses a setting that does not exist', () => {
    expect(ruleSettingOverridesSchema.safeParse({ luck: 3 }).success).toBe(false);
  });
});

describe('loading a stored profile', () => {
  it('loads the current version', () => {
    expect(loadProfile(emptyProfile())).toMatchObject({ ok: true });
  });

  it('refuses a newer version instead of guessing at it', () => {
    expect(loadProfile({ ...emptyProfile(), schemaVersion: 2 })).toEqual({
      ok: false,
      reason: 'newer-version',
      version: 2,
    });
  });

  it('reports a document with no version as invalid', () => {
    expect(loadProfile({ weights: {} })).toMatchObject({ ok: false, reason: 'invalid' });
    expect(loadProfile('not a profile')).toMatchObject({ ok: false, reason: 'invalid' });
  });
});

describe('rule factors', () => {
  it('name only factors that exist in the built-in list', () => {
    const ids = new Set<string>(builtInFactors.map((factor) => factor.id));
    const named = [
      ...ruleFactors.exceptionalSignals,
      ruleFactors.exceptionalMarker,
      ruleFactors.survivalTrigger,
      ruleFactors.aestheticMatch,
    ];
    expect(named.filter((id) => !ids.has(id))).toEqual([]);
  });

  it('fill a group that holds the sheet’s two story factors', () => {
    const filled = builtInFactors
      .filter((factor) => factor.groups.includes(ruleFactors.survivalFillsGroup))
      .map((factor) => factor.id);
    expect(filled).toEqual(['grey-choices', 'companions']);
  });
});
