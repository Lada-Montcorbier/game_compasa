// Why this file exists: checks that miss reasons correct only the game they were given for, that
// unknown reasons are refused, and that a reason becomes a suggestion only once it keeps coming
// back (rule 41).
import {
  builtInFactors,
  findProfileProblems,
  gameIdSchema,
  factorIdSchema,
  profileSchema,
  type MissReason,
  type Profile,
} from '@game-compass/model';
import { sheetCatalog, sheetProfile } from '@game-compass/sheet-data';
import { describe, expect, it } from 'vitest';
import { levelsByGame } from './game-levels.ts';
import { applyMissReasons, isBigMiss, suggestFactors } from './miss-reasons.ts';

const gid = (value: string) => gameIdSchema.parse(value);
const fid = (value: string) => factorIdSchema.parse(value);
const levels = levelsByGame(sheetCatalog, sheetProfile, builtInFactors);
const levelOf = (profile: Profile, game: string, factor: string) =>
  levelsByGame(sheetCatalog, profile, builtInFactors).get(gid(game))?.get(fid(factor))?.level ?? 0;

describe('isBigMiss', () => {
  it('asks why from two rating points away, either way', () => {
    expect([isBigMiss(7, 9), isBigMiss(9, 7), isBigMiss(7, 8.5)]).toEqual([true, true, false]);
  });
});

describe('applyMissReasons', () => {
  // Tainted Grail: rated 7, predicted 9; less exceptional than its level said.
  const tainted = gid('tainted-grail-the-fall-of-avalon');
  const reasons: MissReason[] = [
    { kind: 'factor', factorId: fid('exceptional-craft'), direction: 'weaker' },
    { kind: 'idea', idea: 'weaker-than-the-first' },
  ];
  const updated = applyMissReasons(sheetProfile, tainted, reasons, levels);

  it('records the reasons on that rating only', () => {
    expect(updated.ratings.find((r) => r.gameId === tainted)?.reasons).toEqual(reasons);
    expect(updated.ratings.filter((r) => r.reasons !== undefined)).toHaveLength(1);
  });

  it('moves that game’s level one step for this player, and no other game’s', () => {
    expect(levelOf(sheetProfile, 'tainted-grail-the-fall-of-avalon', 'exceptional-craft')).toBe(2);
    expect(levelOf(updated, 'tainted-grail-the-fall-of-avalon', 'exceptional-craft')).toBe(1);
    expect(levelOf(updated, 'baldurs-gate-3', 'exceptional-craft')).toBe(
      levelOf(sheetProfile, 'baldurs-gate-3', 'exceptional-craft'),
    );
  });

  it('keeps a level at its end instead of going past it', () => {
    // Repetitive is already at 3 for Tainted Grail; sci-fi is absent (0).
    const atEnds: MissReason[] = [
      { kind: 'factor', factorId: fid('repetitive'), direction: 'stronger' },
      { kind: 'factor', factorId: fid('sci-fi'), direction: 'weaker' },
    ];
    const same = applyMissReasons(sheetProfile, tainted, atEnds, levels);
    expect(same.overrides).toEqual(sheetProfile.overrides);
  });

  it('leaves the profile it was given unchanged, and the result still valid', () => {
    expect(sheetProfile.ratings.some((r) => r.reasons !== undefined)).toBe(false);
    expect(profileSchema.safeParse(updated).success).toBe(true);
    expect(findProfileProblems(updated, sheetCatalog, builtInFactors)).toEqual([]);
  });

  it('refuses an unknown reason, a repeated one, and a game that was never rated', () => {
    const unknown = [{ kind: 'idea', idea: 'too-pink' }] as unknown as MissReason[];
    const twice: MissReason[] = [
      { kind: 'factor', factorId: fid('repetitive'), direction: 'stronger' },
      { kind: 'factor', factorId: fid('repetitive'), direction: 'weaker' },
    ];
    expect(() => applyMissReasons(sheetProfile, tainted, unknown, levels)).toThrow();
    expect(() => applyMissReasons(sheetProfile, tainted, twice, levels)).toThrow();
    expect(() => applyMissReasons(sheetProfile, gid('valheim'), reasons, levels)).toThrow(
      'no rating',
    );
  });
});

describe('suggestFactors', () => {
  const explain = (profile: Profile, game: string, reason: MissReason) =>
    applyMissReasons(profile, gid(game), [reason], levels);
  const weakerSequel: MissReason = { kind: 'idea', idea: 'weaker-than-the-first' };
  const carried: MissReason = { kind: 'idea', idea: 'hook-carried-it' };

  it('suggests nothing until a reason explains three misses', () => {
    const two = explain(
      explain(sheetProfile, 'hogwarts-legacy', weakerSequel),
      'mass-effect-legendary-edition',
      weakerSequel,
    );
    expect(suggestFactors(two)).toEqual([]);
  });

  it('suggests a reason once it explains three, naming the games, most frequent first', () => {
    let profile = sheetProfile;
    for (const game of [
      'hogwarts-legacy',
      'mass-effect-legendary-edition',
      'tainted-grail-the-fall-of-avalon',
    ]) {
      profile = explain(profile, game, weakerSequel);
    }
    for (const game of ['divinity-ii', 'dragon-age-inquisition', 'daggerfall', 'deus-ex']) {
      profile = explain(profile, game, carried);
    }
    expect(suggestFactors(profile)).toEqual([
      {
        idea: 'hook-carried-it',
        gameIds: ['dragon-age-inquisition', 'divinity-ii', 'daggerfall', 'deus-ex'],
      },
      {
        idea: 'weaker-than-the-first',
        gameIds: [
          'tainted-grail-the-fall-of-avalon',
          'hogwarts-legacy',
          'mass-effect-legendary-edition',
        ],
      },
    ]);
  });
});
