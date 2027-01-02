// Why this file exists: checks that the question order puts the most useful game first for each
// signal, leaves out games that can't or shouldn't be asked about, and never changes between runs
// (rule 41).
import {
  builtInFactors,
  catalogSchema,
  emptyProfile,
  gameIdSchema,
  profileSchema,
  resolveRuleSettings,
  ruleFactors,
  type Catalog,
  type Profile,
} from '@game-compass/model';
import { sheetCatalog, sheetProfile } from '@game-compass/sheet-data';
import { describe, expect, it } from 'vitest';
import { levelsByGame } from './game-levels.ts';
import { rankQuestions } from './questions.ts';
import type { CatalogScores } from './score-catalog.ts';
import { scoreCatalog } from './score-catalog.ts';
import type { GameScore } from './score-types.ts';

const gid = (value: string) => gameIdSchema.parse(value);
const settings = resolveRuleSettings({});

/** A catalog where every game has the given levels and confidence. */
function catalogOf(
  games: readonly {
    id: string;
    status?: string;
    levels: Record<string, number>;
    confidence?: number;
  }[],
): Catalog {
  return catalogSchema.parse({
    games: games.map((g) => ({ id: g.id, title: g.id, status: g.status ?? 'released' })),
    values: games.flatMap((g) =>
      Object.entries(g.levels).map(([factorId, level]) => ({
        gameId: g.id,
        factorId,
        level,
        source: 'manual',
        confidence: g.confidence ?? 1,
      })),
    ),
  });
}

/** Scores set by hand, so one signal can be tested while the others stay equal. */
function scoresOf(points: Record<string, number>): CatalogScores {
  const scores = new Map<ReturnType<typeof gid>, GameScore>(
    Object.entries(points).map(([id, p]) => [
      gid(id),
      { kind: 'scored', gameId: gid(id), points: p, spread: 0, steps: [] },
    ]),
  );
  return {
    scores,
    ratings: new Map(),
    scale: {},
    learned: new Map(),
    weights: { factors: new Map(), variants: new Map() },
    settings,
  };
}

const ratedOnce = (id: string): Profile =>
  profileSchema.parse({
    ...emptyProfile(),
    ratings: [{ gameId: id, rating: 7, ratedAt: '2027-01-01T12:00:00Z' }],
  });

function rank(catalog: Catalog, profile: Profile, points: Record<string, number>) {
  return rankQuestions(
    catalog,
    profile,
    builtInFactors,
    levelsByGame(catalog, profile, builtInFactors),
    scoresOf(points),
  );
}

describe('rankQuestions', () => {
  it('asks first about a game predicted right at a band edge', () => {
    const catalog = catalogOf([
      { id: 'rated', levels: { 'sci-fi': 2 } },
      { id: 'at-edge', levels: { 'dark-tone': 2 } },
      { id: 'mid-band', levels: { 'dark-tone': 2 } },
    ]);
    // 68 points is exactly 8 (Loved's edge); 44 is 7, a whole point from any edge.
    const order = rank(catalog, ratedOnce('rated'), { rated: 0, 'at-edge': 68, 'mid-band': 44 });
    expect(order.map((q) => q.gameId)).toEqual(['at-edge', 'mid-band']);
    expect(order[0]?.nearBandEdge).toBe(1);
    expect(order[1]?.nearBandEdge).toBe(0);
  });

  it('asks first about a mix of factors unlike anything rated', () => {
    const catalog = catalogOf([
      { id: 'rated', levels: { 'dark-tone': 2, 'grey-choices': 2 } },
      { id: 'familiar', levels: { 'dark-tone': 2, 'grey-choices': 2 } },
      { id: 'new-ground', levels: { 'survival-building': 2, 'free-form-building': 2 } },
    ]);
    const order = rank(catalog, ratedOnce('rated'), { rated: 0, familiar: 44, 'new-ground': 44 });
    expect(order.map((q) => q.gameId)).toEqual(['new-ground', 'familiar']);
    expect(order[0]?.unfamiliar).toBe(1);
    expect(order[1]?.unfamiliar).toBeCloseTo(0, 10);
  });

  it('asks first about a game whose levels are less sure, or still in early access', () => {
    const catalog = catalogOf([
      { id: 'rated', levels: { 'sci-fi': 2 } },
      { id: 'checked', levels: { 'dark-tone': 2 }, confidence: 1 },
      { id: 'guessed', levels: { 'dark-tone': 2 }, confidence: 0.5 },
      { id: 'early', status: 'early-access', levels: { 'dark-tone': 2 }, confidence: 1 },
    ]);
    const order = rank(catalog, ratedOnce('rated'), {
      rated: 0,
      checked: 44,
      guessed: 44,
      early: 44,
    });
    expect(order.map((q) => q.gameId)).toEqual(['early', 'guessed', 'checked']);
  });

  it('leaves out rated, skipped, unreleased and ruled-out games', () => {
    const catalog = catalogOf([
      { id: 'rated', levels: { 'sci-fi': 2 } },
      { id: 'skipped', levels: { 'dark-tone': 2 } },
      { id: 'coming', status: 'coming', levels: { 'dark-tone': 2 } },
      { id: 'askable', levels: { 'dark-tone': 2 } },
    ]);
    const profile = profileSchema.parse({
      ...ratedOnce('rated'),
      shelf: [{ gameId: 'skipped', status: 'skipped' }],
    });
    const points = { rated: 0, skipped: 44, coming: 44, askable: 44 };
    expect(rank(catalog, profile, points).map((q) => q.gameId)).toEqual(['askable']);
  });

  it('treats every game as unfamiliar before the first rating', () => {
    const catalog = catalogOf([{ id: 'only', levels: { 'dark-tone': 2 } }]);
    expect(rank(catalog, emptyProfile(), { only: 44 })[0]?.unfamiliar).toBe(1);
  });
});

describe('rankQuestions on the sheet', () => {
  const levels = levelsByGame(sheetCatalog, sheetProfile, builtInFactors);
  const scored = scoreCatalog(sheetCatalog, sheetProfile, builtInFactors, ruleFactors);
  const order = rankQuestions(sheetCatalog, sheetProfile, builtInFactors, levels, scored);

  it('never asks about a game that is rated, not out yet, or ruled out by a hard line', () => {
    const ids = new Set<string>(order.map((q) => q.gameId));
    expect(sheetProfile.ratings.some((r) => ids.has(r.gameId))).toBe(false);
    expect(ids.has('the-witcher-4')).toBe(false);
    expect(ids.has('enderal-forgotten-stories')).toBe(false);
    expect(order.length).toBeGreaterThan(0);
  });

  it('gives the same order every time, with usefulness between 0 and 1', () => {
    expect(rankQuestions(sheetCatalog, sheetProfile, builtInFactors, levels, scored)).toEqual(
      order,
    );
    expect(order.every((q) => q.usefulness >= 0 && q.usefulness <= 1)).toBe(true);
  });
});
