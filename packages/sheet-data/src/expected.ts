// Why this file exists: what the sheet itself computed, kept as the engine's expected results so
// "the engine reproduces the sheet" is a test, not a claim. Numbers only, no notes.
import { factorIdSchema, gameIdSchema } from '@game-compass/model';
import { z } from 'zod';
import expectedJson from './expected.json' with { type: 'json' };

const expectedSchema = z.strictObject({
  /** Per factor: the sheet's learned weight and the blended weight it scored with. */
  weights: z.array(
    z.strictObject({ factorId: factorIdSchema, learned: z.number(), used: z.number() }),
  ),
  /**
   * Per game: the sheet's score in points, or `ruled-out` where the sheet gave its −100 veto.
   * Clair Obscur appears once, with its score as a rated game.
   */
  scores: z.array(
    z.strictObject({
      gameId: gameIdSchema,
      points: z.union([z.number(), z.literal('ruled-out')]),
    }),
  ),
});

export const sheetExpected = expectedSchema.parse(expectedJson);

/**
 * The factors the sheet scored with. Factors added since (like falls off late) are left out when
 * the engine is checked against the sheet, since the sheet never knew them.
 */
export const sheetFactorIds: ReadonlySet<string> = new Set(
  sheetExpected.weights.map((weight) => weight.factorId),
);
