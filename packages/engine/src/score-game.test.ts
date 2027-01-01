// Why this file exists: each scoring rule checked on its own, at the edge where it starts and
// stops applying (rule 41), on small hand-made games rather than the sheet.
import {
  builtInFactors,
  factorIdSchema,
  gameIdSchema,
  resolveRuleSettings,
  ruleFactors,
  type FactorId,
  type FactorLevel,
} from '@game-compass/model';
import { describe, expect, it } from 'vitest';
import type { GameLevel } from './game-levels.ts';
import { scoreGame, type GameToScore, type ScoringRules } from './score-game.ts';
import type { GameScore, ScoreStep } from './score-types.ts';

const id = (value: string) => factorIdSchema.parse(value);
const gameId = gameIdSchema.parse('test-game');
const settings = resolveRuleSettings({});

/** Every factor weighs 10 (pluses) or −10 (minuses) unless a test says otherwise. */
function rulesWith(overrides: Partial<ScoringRules> = {}): ScoringRules {
  const factors = new Map<FactorId, number>(
    builtInFactors.map((f) => [f.id, f.kind === 'plus' ? 10 : -10]),
  );
  return {
    factors: builtInFactors,
    weights: { factors, variants: new Map() },
    hardLines: new Set([id('slasher-horror')]),
    ruleFactors,
    settings,
    ...overrides,
  };
}

function game(
  levels: Record<string, FactorLevel | GameLevel>,
  extra: Partial<GameToScore> = {},
): GameToScore {
  return {
    gameId,
    spread: 0,
    levels: new Map(
      Object.entries(levels).map(([factorId, level]) => [
        id(factorId),
        typeof level === 'number' ? { level } : level,
      ]),
    ),
    ...extra,
  };
}

function scored(score: GameScore): { points: number; steps: readonly ScoreStep[] } {
  if (score.kind !== 'scored') throw new Error('Expected a scored game');
  return score;
}
const step = (score: GameScore, kind: ScoreStep['kind']) =>
  scored(score).steps.find((s) => s.kind === kind);

describe('hard lines', () => {
  it('rule a game out from level 1 and name the factor', () => {
    expect(scoreGame(game({ 'slasher-horror': 1, 'dark-tone': 3 }), rulesWith())).toEqual({
      kind: 'ruled-out',
      gameId,
      hardLines: [id('slasher-horror')],
    });
  });

  it('leave a game alone at level 0', () => {
    expect(scoreGame(game({ 'slasher-horror': 0 }), rulesWith()).kind).toBe('scored');
  });
});

describe('weighted factors', () => {
  it('count level 2 as the full weight and level 3 as one and a half', () => {
    expect(scored(scoreGame(game({ 'dark-tone': 2 }), rulesWith())).points).toBe(10);
    expect(scored(scoreGame(game({ 'dark-tone': 3 }), rulesWith())).points).toBe(15);
  });

  it('add up to the total with every other step', () => {
    const score = scored(
      scoreGame(game({ 'dark-tone': 2, 'sci-fi': 1, 'grey-choices': 2 }), rulesWith()),
    );
    expect(score.points).toBe(score.steps.reduce((sum, s) => sum + s.points, 0));
  });
});

describe('exceptional', () => {
  it('forgives 75% of soft minuses from two signals, not one', () => {
    const one = game({ 'distinct-world': 2, 'sci-fi': 2 });
    const two = game({ 'distinct-world': 2, 'grey-choices': 2, 'sci-fi': 2 });
    expect(step(scoreGame(one, rulesWith()), 'exceptional')).toBeUndefined();
    expect(step(scoreGame(two, rulesWith()), 'exceptional')?.points).toBe(7.5);
  });

  it('applies from the marker factor alone', () => {
    const marked = game({ 'exceptional-craft': 2, 'sci-fi': 2 });
    expect(step(scoreGame(marked, rulesWith()), 'exceptional')?.points).toBe(7.5);
  });

  it('needs level 2 on a signal, not 1', () => {
    const weak = game({ 'distinct-world': 1, 'grey-choices': 1, 'sci-fi': 2 });
    expect(step(scoreGame(weak, rulesWith()), 'exceptional')).toBeUndefined();
  });
});

describe('survival lens', () => {
  it('counts missing story factors as met for a survival builder', () => {
    const lens = step(scoreGame(game({ 'survival-building': 2 }), rulesWith()), 'survival-lens');
    expect(lens).toEqual({
      kind: 'survival-lens',
      filled: [id('grey-choices'), id('companions')],
      points: 20,
    });
  });

  it('fills only what is missing, and only the gap', () => {
    const partly = game({ 'survival-building': 2, 'grey-choices': 1, companions: 2 });
    expect(step(scoreGame(partly, rulesWith()), 'survival-lens')?.points).toBe(5);
  });

  it('stays off when the setting is off or the game is no survival builder', () => {
    const off = rulesWith({ settings: { ...settings, survivalLensSkipsStory: false } });
    expect(step(scoreGame(game({ 'survival-building': 2 }), off), 'survival-lens')).toBeUndefined();
    expect(
      step(scoreGame(game({ 'survival-building': 1 }), rulesWith()), 'survival-lens'),
    ).toBeUndefined();
  });
});

describe('aesthetic match and dealbreaker', () => {
  it('forgive half the hard minuses when it is the player’s aesthetic', () => {
    const score = scoreGame(game({ 'own-aesthetic': 2, 'dodge-heavy': 2 }), rulesWith());
    expect(step(score, 'aesthetic-match')?.points).toBe(5);
  });

  it('charge the dealbreaker from two hard minuses, not one', () => {
    expect(step(scoreGame(game({ 'dodge-heavy': 1 }), rulesWith()), 'dealbreaker')).toBeUndefined();
    const two = step(
      scoreGame(game({ 'dodge-heavy': 1, 'mmo-traits': 1 }), rulesWith()),
      'dealbreaker',
    );
    expect(two).toEqual({
      kind: 'dealbreaker',
      hardMinuses: [id('dodge-heavy'), id('mmo-traits')],
      points: -15,
    });
  });
});

describe('plays like and variety', () => {
  const other = gameIdSchema.parse('other');

  it('give nothing at 50% similarity and the full amount at 100%', () => {
    const half = game({}, { playsLike: { gameId: other, similarity: 0.5 } });
    const full = game({}, { playsLike: { gameId: other, similarity: 1 } });
    expect(step(scoreGame(half, rulesWith()), 'plays-like')).toBeUndefined();
    expect(step(scoreGame(full, rulesWith()), 'plays-like')?.points).toBe(20);
  });

  it('take variety off as a penalty', () => {
    const close = game({}, { variety: { gameId: other, similarity: 1 } });
    expect(step(scoreGame(close, rulesWith()), 'variety')?.points).toBe(-15);
  });
});

describe('variants and mood', () => {
  const variants = new Map([
    [
      id('custom-character'),
      new Map([
        ['female', 15],
        ['male', 0],
      ]),
    ],
  ]);

  it('count the best weight among the variants the game offers', () => {
    const both = game({ 'custom-character': { level: 2, variants: ['female', 'male'] } });
    const score = scoreGame(both, rulesWith({ weights: { factors: new Map(), variants } }));
    expect(step(score, 'factor')).toEqual({
      kind: 'factor',
      factorId: id('custom-character'),
      variant: 'female',
      points: 15,
    });
  });

  it('fall back to the factor’s weight for a variant the player never weighted', () => {
    const onlyMale = game({ 'custom-character': { level: 2, variants: ['male'] } });
    const factors = new Map([[id('custom-character'), 10]]);
    const unweighted = scoreGame(
      onlyMale,
      rulesWith({ weights: { factors, variants: new Map() } }),
    );
    expect(scored(unweighted).points).toBe(10);
  });

  it('use the factor’s weight when the level names no variants', () => {
    const unknown = game({ 'custom-character': 2 });
    expect(
      scored(
        scoreGame(
          unknown,
          rulesWith({ weights: { factors: new Map([[id('custom-character'), 10]]), variants } }),
        ),
      ).points,
    ).toBe(10);
  });

  it('add the mood bonus only to factors in the mood’s group', () => {
    const mood = rulesWith({ mood: 'survival' });
    expect(
      scored(scoreGame(game({ 'survival-building': 2, 'grey-choices': 2, companions: 2 }), mood))
        .points,
    ).toBe(40);
    expect(scored(scoreGame(game({ 'dark-tone': 2 }), mood)).points).toBe(10);
  });
});
