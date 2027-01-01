// Why this file exists: the sheet's scoring rules, one small step each, run in a fixed order for
// one game. Each step returns its own points, so the total and its reasons can never disagree.
import type { Factor, FactorId, GameId, RuleFactors, RuleSettings } from '@game-compass/model';
import { levelStrength, type GameLevel, type GameLevels } from './game-levels.ts';
import type { GameScore, ScoreStep } from './score-types.ts';
import { similarityRamp } from './similarity.ts';
import type { UsedWeights } from './weights.ts';

export interface GameToScore {
  readonly gameId: GameId;
  readonly levels: GameLevels;
  readonly spread: number;
  readonly playsLike?: { readonly gameId: GameId; readonly similarity: number };
  readonly variety?: { readonly gameId: GameId; readonly similarity: number };
}

export interface ScoringRules {
  readonly factors: readonly Factor[];
  readonly weights: UsedWeights;
  readonly hardLines: ReadonlySet<FactorId>;
  readonly ruleFactors: RuleFactors;
  readonly settings: RuleSettings;
  readonly mood?: string;
}

/** A rule factor counts as present from level 2, the level that carries its full weight. */
const presentFromStrength = 1;

export function scoreGame(game: GameToScore, rules: ScoringRules): GameScore {
  const { factors, settings, ruleFactors } = rules;
  const strength = (id: FactorId) => {
    const level = game.levels.get(id)?.level;
    return level === undefined ? 0 : levelStrength(level);
  };

  const hardLines = factors.filter((f) => rules.hardLines.has(f.id) && strength(f.id) > 0);
  if (hardLines.length > 0) {
    return { kind: 'ruled-out', gameId: game.gameId, hardLines: hardLines.map((f) => f.id) };
  }

  const steps: ScoreStep[] = [];
  const sums = { plus: 0, 'soft-minus': 0, 'hard-minus': 0 };
  const hardMinuses: FactorId[] = [];
  for (const factor of factors) {
    const level = game.levels.get(factor.id);
    if (level === undefined || level.level === 0) continue;
    const { weight, variant } = effectiveWeight(factor, level, rules);
    const points = levelStrength(level.level) * weight;
    sums[factor.kind] += points;
    if (factor.kind === 'hard-minus') hardMinuses.push(factor.id);
    if (points !== 0) {
      steps.push(
        variant === undefined
          ? { kind: 'factor', factorId: factor.id, points }
          : { kind: 'factor', factorId: factor.id, variant, points },
      );
    }
  }

  if (
    strength(ruleFactors.survivalTrigger) >= presentFromStrength &&
    settings.survivalLensSkipsStory
  ) {
    const fills = factors.filter((f) => f.groups.includes(ruleFactors.survivalFillsGroup));
    const missing = fills.filter((f) => strength(f.id) < presentFromStrength);
    const points = missing.reduce(
      (sum, f) => sum + (1 - strength(f.id)) * effectiveWeight(f, undefined, rules).weight,
      0,
    );
    if (points !== 0)
      steps.push({ kind: 'survival-lens', filled: missing.map((f) => f.id), points });
  }

  const signals = ruleFactors.exceptionalSignals.filter(
    (id) => strength(id) >= presentFromStrength,
  );
  const exceptional =
    signals.length >= settings.exceptionalThreshold ||
    strength(ruleFactors.exceptionalMarker) >= presentFromStrength;
  if (exceptional && sums['soft-minus'] !== 0) {
    steps.push({
      kind: 'exceptional',
      points: (settings.exceptionalSoftMinusShare - 1) * sums['soft-minus'],
    });
  }
  if (strength(ruleFactors.aestheticMatch) >= presentFromStrength && sums['hard-minus'] !== 0) {
    steps.push({
      kind: 'aesthetic-match',
      points: (settings.aestheticHardMinusShare - 1) * sums['hard-minus'],
    });
  }
  if (hardMinuses.length >= 2 && settings.dealbreakerPenalty !== 0) {
    steps.push({ kind: 'dealbreaker', hardMinuses, points: settings.dealbreakerPenalty });
  }

  const playsLike = similarityRamp(game.playsLike?.similarity ?? 0) * settings.playsLikeBonus;
  if (game.playsLike !== undefined && playsLike !== 0) {
    steps.push({ kind: 'plays-like', ...game.playsLike, points: playsLike });
  }
  const variety = similarityRamp(game.variety?.similarity ?? 0) * settings.varietyPenalty;
  if (game.variety !== undefined && variety !== 0) {
    steps.push({ kind: 'variety', ...game.variety, points: -variety });
  }

  const points = steps.reduce((sum, step) => sum + step.points, 0);
  return { kind: 'scored', gameId: game.gameId, points, spread: game.spread, steps };
}

/**
 * The weight a factor counts with in this game. With variants, the player takes the option that
 * suits them best among those the game offers; a variant they never weighted uses the factor's
 * weight. A mood adds its bonus to every factor in its group.
 */
function effectiveWeight(
  factor: Factor,
  level: GameLevel | undefined,
  rules: ScoringRules,
): { readonly weight: number; readonly variant?: string } {
  const base = rules.weights.factors.get(factor.id) ?? 0;
  const mood =
    rules.mood !== undefined && factor.groups.includes(rules.mood) ? rules.settings.moodBonus : 0;
  const offered = level?.variants;
  if (offered === undefined) return { weight: base + mood };

  const variantWeights = rules.weights.variants.get(factor.id);
  let best: { weight: number; variant: string } | undefined;
  for (const variant of offered) {
    const weight = variantWeights?.get(variant) ?? base;
    if (best === undefined || weight > best.weight) best = { weight, variant };
  }
  return best === undefined
    ? { weight: base + mood }
    : { weight: best.weight + mood, variant: best.variant };
}
