// Why this file exists: one answer about the right game teaches the engine more than several easy
// ones. This orders the games a player could rate by how much their rating would teach: near a
// band edge, unlike anything rated, or uncertain (decision 0010). The rating queue and onboarding
// use it.
import {
  questionRules,
  type Catalog,
  type Factor,
  type GameId,
  type Profile,
} from '@game-compass/model';
import type { GameLevels } from './game-levels.ts';
import { pointsToRating } from './rating.ts';
import type { CatalogScores } from './score-catalog.ts';
import { cosineSimilarity, toVector } from './similarity.ts';

export interface Question {
  readonly gameId: GameId;
  /** 0 to 1: how much a rating of this game would teach. */
  readonly usefulness: number;
  /** Each signal from 0 to 1, so the screen can say why it asks. */
  readonly nearBandEdge: number;
  readonly unfamiliar: number;
  readonly uncertain: number;
}

/**
 * Games worth asking about, most useful first. Left out: games already rated, games the player
 * skipped, games not out yet, and games one of their hard lines rules out.
 */
export function rankQuestions(
  catalog: Catalog,
  profile: Profile,
  factors: readonly Factor[],
  levels: ReadonlyMap<GameId, GameLevels>,
  scored: CatalogScores,
): Question[] {
  const rated = new Set(profile.ratings.map((rating) => rating.gameId));
  const skipped = new Set(
    profile.shelf.filter((entry) => entry.status === 'skipped').map((entry) => entry.gameId),
  );
  const ratedVectors = [...rated].flatMap((id) => {
    const gameLevels = levels.get(id);
    return gameLevels === undefined ? [] : [toVector(id, gameLevels, factors)];
  });
  const confidences = new Map<GameId, number[]>();
  for (const value of catalog.values) {
    confidences.set(value.gameId, [...(confidences.get(value.gameId) ?? []), value.confidence]);
  }
  const edges = [scored.settings.lovedFrom, scored.settings.likedFrom, scored.settings.mixedFrom];
  const { weights } = questionRules;

  const questions = catalog.games.flatMap((game) => {
    const score = scored.scores.get(game.id);
    const gameLevels = levels.get(game.id);
    if (
      rated.has(game.id) ||
      skipped.has(game.id) ||
      game.status === 'coming' ||
      score?.kind !== 'scored' ||
      gameLevels === undefined
    ) {
      return [];
    }

    const rating = pointsToRating(score.points, scored.scale, scored.settings);
    const distance = Math.min(...edges.map((edge) => Math.abs(rating - edge)));
    const nearBandEdge = Math.max(0, 1 - distance / questionRules.bandEdgeReach);

    const vector = toVector(game.id, gameLevels, factors);
    const closest = Math.max(0, ...ratedVectors.map((r) => cosineSimilarity(vector, r)));
    const unfamiliar = ratedVectors.length === 0 ? 1 : 1 - closest;

    const known = confidences.get(game.id) ?? [];
    const meanConfidence =
      known.length === 0 ? 0 : known.reduce((sum, c) => sum + c, 0) / known.length;
    const uncertain = Math.max(
      1 - meanConfidence,
      game.status === 'early-access' ? questionRules.earlyAccessUncertainty : 0,
    );

    const usefulness =
      weights.nearBandEdge * nearBandEdge +
      weights.unfamiliar * unfamiliar +
      weights.uncertain * uncertain;
    return [{ gameId: game.id, usefulness, nearBandEdge, unfamiliar, uncertain }];
  });

  // Most useful first; equal ones by id, so the order is the same on every run.
  return questions.sort((a, b) => b.usefulness - a.usefulness || a.gameId.localeCompare(b.gameId));
}
