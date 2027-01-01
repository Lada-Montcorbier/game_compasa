// Why this file exists: what the sheet itself computed, kept as the engine's expected results so
// "the engine reproduces the sheet" is a test, not a claim. Numbers only, no notes.
import { factorIdSchema } from '@game-compass/model';
import { z } from 'zod';
import expectedJson from './expected.json' with { type: 'json' };

const expectedSchema = z.strictObject({
  /** Per factor: the sheet's learned weight and the blended weight it scored with. */
  weights: z.array(
    z.strictObject({ factorId: factorIdSchema, learned: z.number(), used: z.number() }),
  ),
});

export const sheetExpected = expectedSchema.parse(expectedJson);
