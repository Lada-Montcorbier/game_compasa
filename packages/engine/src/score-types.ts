// Why this file exists: what a score is made of. Each step says what moved the score and by how
// much, in ids and numbers rather than sentences, so the "why it fits you" panel can word it from
// the dictionaries (rule 20) and tests can check every step on its own.
import type { FactorId, GameId } from '@game-compass/model';

export type ScoreStep =
  /** One factor's share: strength × weight. `variant` is the option that gave the weight. */
  | {
      readonly kind: 'factor';
      readonly factorId: FactorId;
      readonly variant?: string;
      readonly points: number;
    }
  /** A survival builder: these missing story factors count as met. */
  | {
      readonly kind: 'survival-lens';
      readonly filled: readonly FactorId[];
      readonly points: number;
    }
  /** An exceptional game: the part of its soft minuses it is forgiven. */
  | { readonly kind: 'exceptional'; readonly points: number }
  /** The player's aesthetic: the part of its hard minuses it is forgiven. */
  | { readonly kind: 'aesthetic-match'; readonly points: number }
  /** Two or more hard minuses together cost extra. */
  | {
      readonly kind: 'dealbreaker';
      readonly hardMinuses: readonly FactorId[];
      readonly points: number;
    }
  /** Similar to a game the player loved. */
  | {
      readonly kind: 'plays-like';
      readonly gameId: GameId;
      readonly similarity: number;
      readonly points: number;
    }
  /** Similar to a game the player is playing now, so less of a change. */
  | {
      readonly kind: 'variety';
      readonly gameId: GameId;
      readonly similarity: number;
      readonly points: number;
    };

export type GameScore =
  /** One of the player's hard lines is in the game: no score, whatever else it has. */
  | { readonly kind: 'ruled-out'; readonly gameId: GameId; readonly hardLines: readonly FactorId[] }
  | {
      readonly kind: 'scored';
      readonly gameId: GameId;
      /** The sum of the steps. */
      readonly points: number;
      /** ± points of uncertainty: early access and unreleased games can still change. */
      readonly spread: number;
      readonly steps: readonly ScoreStep[];
    };

/** Per evening, not stored: a mood adds weight to every factor in one group. */
export interface ScoreContext {
  readonly mood?: string;
}
