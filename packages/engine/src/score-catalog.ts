// Why this file exists: the one entry point that scores a whole catalog for one player. It works
// out levels, learns weights and finds similar games once, then scores each game, so the screens
// never repeat any of it, and turns points into ratings out of 10. Scoring with given weights is
// its own function, because the accuracy check scores each game with weights learned without it.
import {
  resolveRuleSettings,
  type Catalog,
  type Factor,
  type GameId,
  type Profile,
  type ReleaseStatus,
  type RuleFactors,
  type RuleSettings,
} from '@game-compass/model';
import { levelsByGame, type GameLevels } from './game-levels.ts';
import { learnWeights, type LearnedWeights } from './learning.ts';
import { fitRatingScale, rate, type Rating, type RatingScale } from './rating.ts';
import { scoreGame } from './score-game.ts';
import type { GameScore, ScoreContext } from './score-types.ts';
import { mostSimilar, toVector } from './similarity.ts';
import { usedWeights, type UsedWeights } from './weights.ts';

export interface CatalogScores {
  readonly scores: ReadonlyMap<GameId, GameScore>;
  /** Every game that wasn't ruled out, as a rating out of 10. */
  readonly ratings: ReadonlyMap<GameId, Rating>;
  readonly scale: RatingScale;
  readonly learned: LearnedWeights;
  readonly weights: UsedWeights;
  readonly settings: RuleSettings;
}

/** Learns from the player's ratings, then scores every game in the catalog. */
export function scoreCatalog(
  catalog: Catalog,
  profile: Profile,
  factors: readonly Factor[],
  ruleFactors: RuleFactors,
  context: ScoreContext = {},
): CatalogScores {
  const settings = resolveRuleSettings(profile.ruleSettings);
  const levels = levelsByGame(catalog, profile, factors);
  const learned = learnWeights(profile, levels, factors, settings);
  const weights = usedWeights(profile, learned, factors, settings);
  const scores = scoreWithWeights({
    catalog,
    profile,
    factors,
    ruleFactors,
    levels,
    weights,
    settings,
    context,
  });
  const scale = fitRatingScale(
    profile.ratings.flatMap((rating) => {
      const score = scores.get(rating.gameId);
      return score?.kind === 'scored' ? [{ points: score.points, rating: rating.rating }] : [];
    }),
  );
  const ratings = new Map(
    [...scores.values()].flatMap((score) =>
      score.kind === 'scored'
        ? [[score.gameId, rate(score.points, score.spread, scale, settings)] as const]
        : [],
    ),
  );
  return { scores, ratings, scale, learned, weights, settings };
}

export interface WeightedScoring {
  readonly catalog: Catalog;
  readonly profile: Profile;
  readonly factors: readonly Factor[];
  readonly ruleFactors: RuleFactors;
  readonly levels: ReadonlyMap<GameId, GameLevels>;
  readonly weights: UsedWeights;
  readonly settings: RuleSettings;
  readonly context?: ScoreContext;
  /** Score only these games; every game when left out. */
  readonly only?: ReadonlySet<GameId>;
}

/** Scores games with weights already decided, finding each game's most similar references. */
export function scoreWithWeights(input: WeightedScoring): ReadonlyMap<GameId, GameScore> {
  const { catalog, profile, factors, levels, settings } = input;
  const vectors = new Map(
    [...levels].map(([gameId, gameLevels]) => [gameId, toVector(gameId, gameLevels, factors)]),
  );
  const played = new Set([
    ...profile.ratings.map((rating) => rating.gameId),
    ...profile.shelf.filter((entry) => entry.status === 'played').map((entry) => entry.gameId),
  ]);
  const referencesFor = (gameIds: readonly GameId[]) =>
    gameIds.flatMap((id) => {
      const vector = vectors.get(id);
      return vector === undefined ? [] : [vector];
    });
  const loved = referencesFor(
    profile.ratings.filter((r) => r.rating >= settings.lovedFrom).map((r) => r.gameId),
  );
  const playing = referencesFor(
    profile.shelf.filter((entry) => entry.status === 'playing').map((entry) => entry.gameId),
  );

  const mood = input.context?.mood;
  const rules = {
    factors,
    weights: input.weights,
    hardLines: new Set(profile.hardLines),
    ruleFactors: input.ruleFactors,
    settings,
    ...(mood === undefined ? {} : { mood }),
  };
  const scores = new Map<GameId, GameScore>();
  for (const game of catalog.games) {
    if (input.only !== undefined && !input.only.has(game.id)) continue;
    const vector = vectors.get(game.id);
    const gameLevels = levels.get(game.id);
    if (vector === undefined || gameLevels === undefined) continue;
    const playsLike = mostSimilar(vector, loved);
    // A game already played (rated, or shelved as played) isn't steered by variety: it only
    // helps choose what to play next. The accuracy check hides a rating, not the fact it was played.
    const variety = played.has(game.id) ? undefined : mostSimilar(vector, playing);
    scores.set(
      game.id,
      scoreGame(
        {
          gameId: game.id,
          levels: gameLevels,
          spread: spreadFor(game.status, settings),
          ...(playsLike === undefined ? {} : { playsLike }),
          ...(variety === undefined ? {} : { variety }),
        },
        rules,
      ),
    );
  }
  return scores;
}

function spreadFor(status: ReleaseStatus, settings: RuleSettings): number {
  if (status === 'early-access') return settings.earlyAccessSpread;
  if (status === 'coming') return settings.unreleasedSpread;
  return 0;
}
