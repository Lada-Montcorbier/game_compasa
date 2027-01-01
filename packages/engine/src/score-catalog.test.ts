// Why this file exists: checks what the catalog scorer adds on top of the single-game rules:
// similar-game lookups, variety only for unplayed games, ranges by release status, the mood, and
// that a large catalog scores fast enough (rule 41).
import {
  builtInFactors,
  catalogSchema,
  emptyProfile,
  gameIdSchema,
  profileSchema,
  ruleFactors,
  type Catalog,
} from '@game-compass/model';
import { sheetCatalog, sheetProfile } from '@game-compass/sheet-data';
import { describe, expect, it } from 'vitest';
import { levelsByGame } from './game-levels.ts';
import { scoreCatalog } from './score-catalog.ts';
import type { GameScore } from './score-types.ts';
import { cosineSimilarity, mostSimilar, toVector } from './similarity.ts';

const gid = (value: string) => gameIdSchema.parse(value);
const { scores } = scoreCatalog(sheetCatalog, sheetProfile, builtInFactors, ruleFactors);
const scoreOf = (id: string): GameScore | undefined => scores.get(gid(id));
const kinds = (score: GameScore | undefined) =>
  score?.kind === 'scored' ? score.steps.map((s) => s.kind) : [];

describe('scoreCatalog on the sheet', () => {
  it('skips variety for games already rated, and for the game being played', () => {
    expect(kinds(scoreOf('wartales'))).toContain('variety');
    expect(kinds(scoreOf('enshrouded'))).not.toContain('variety');
    expect(kinds(scoreOf('bellwright'))).not.toContain('variety');
  });

  it('never finds a game most like itself', () => {
    const bg3 = scoreOf('baldurs-gate-3');
    const playsLike =
      bg3?.kind === 'scored' ? bg3.steps.find((s) => s.kind === 'plays-like') : undefined;
    expect(playsLike?.kind === 'plays-like' ? playsLike.gameId : undefined).toBe(
      'divinity-original-sin-2',
    );
  });

  it('spreads early access by 10 points, coming games by 20, released ones not at all', () => {
    const spread = (id: string) => {
      const score = scoreOf(id);
      return score?.kind === 'scored' ? score.spread : NaN;
    };
    expect([spread('bellwright'), spread('the-witcher-4'), spread('skyrim')]).toEqual([10, 20, 0]);
  });

  it('raises survival games when the mood is survival', () => {
    const survival = scoreCatalog(sheetCatalog, sheetProfile, builtInFactors, ruleFactors, {
      mood: 'survival',
    }).scores.get(gid('valheim'));
    const plain = scoreOf('valheim');
    const points = (score: GameScore | undefined) =>
      score?.kind === 'scored' ? score.points : NaN;
    expect(points(survival)).toBeGreaterThan(points(plain));
  });
});

describe('similarity', () => {
  const levels = levelsByGame(sheetCatalog, sheetProfile, builtInFactors);
  const vector = (id: string) =>
    toVector(gid(id), levels.get(gid(id)) ?? new Map(), builtInFactors);

  it('is 1 for a game with itself and 0 for a game with no levels', () => {
    const empty = toVector(gid('empty'), new Map(), builtInFactors);
    expect(cosineSimilarity(vector('skyrim'), vector('skyrim'))).toBeCloseTo(1, 10);
    expect(cosineSimilarity(vector('skyrim'), empty)).toBe(0);
  });

  it('finds nothing when the only reference is the game itself', () => {
    expect(mostSimilar(vector('skyrim'), [vector('skyrim')])).toBeUndefined();
  });
});

describe('a large catalog', () => {
  // 50,000 games with the sheet's games' levels repeated: enough to see whether scoring stays
  // quick as the catalog grows. The time shows in the test report; the bound only catches a
  // big slowdown. A real phone is checked with the first screen.
  const size = 50_000;
  const big: Catalog = catalogSchema.parse({
    games: Array.from({ length: size }, (_, i) => ({
      id: `game-${String(i)}`,
      title: `Game ${String(i)}`,
      status: 'released',
    })),
    values: Array.from({ length: size }, (_, i) =>
      sheetCatalog.values
        .filter((v) => v.gameId === sheetCatalog.games[i % sheetCatalog.games.length]?.id)
        .map((v) => ({ ...v, gameId: `game-${String(i)}` })),
    ).flat(),
  });
  const profile = profileSchema.parse({ ...emptyProfile(), weights: sheetProfile.weights });

  it('scores 50,000 games within a few seconds', () => {
    const started = Date.now();
    const result = scoreCatalog(big, profile, builtInFactors, ruleFactors);
    expect(result.scores.size).toBe(size);
    expect(Date.now() - started).toBeLessThan(10_000);
  }, 30_000);
});
