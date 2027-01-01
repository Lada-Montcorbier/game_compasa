// Why this file exists: when a rating lands far from the prediction, the player can say why with
// a chip. The chips, and when a miss counts as big enough to ask, are defined here once, for the
// engine, the rating screen and the tests (decision 0010).
import { z } from 'zod';
import { factorIdSchema, hasNoRepeats } from './ids.ts';

export const missRules = {
  /** A rating this many points or more from the prediction asks why. */
  bigMissFrom: 2,
  /** A reason with no factor behind it becomes a factor suggestion after this many games. */
  suggestAfterGames: 3,
} as const;

/**
 * Reasons no factor measures yet. Each one that keeps explaining misses becomes a suggestion to
 * add it as a factor. They come from the owner's own sheet notes; "falls off late" and "bugs /
 * jank" started here and became factors.
 */
export const missIdeaSchema = z.enum(['weaker-than-the-first', 'hook-carried-it']);
export type MissIdea = z.infer<typeof missIdeaSchema>;

export const missReasonSchema = z.discriminatedUnion('kind', [
  /** An existing factor was stronger or weaker in this game than its level said. */
  z.strictObject({
    kind: z.literal('factor'),
    factorId: factorIdSchema,
    direction: z.enum(['stronger', 'weaker']),
  }),
  z.strictObject({ kind: z.literal('idea'), idea: missIdeaSchema }),
]);
export type MissReason = z.infer<typeof missReasonSchema>;

/** A reason's identity: the same factor in both directions counts as one reason. */
export function missReasonKey(reason: MissReason): string {
  return reason.kind === 'factor' ? `factor:${reason.factorId}` : `idea:${reason.idea}`;
}

export const missReasonsSchema = z
  .array(missReasonSchema)
  .min(1)
  .max(5)
  .refine((reasons) => hasNoRepeats(reasons.map(missReasonKey)), {
    error: 'Each reason can be given once',
  });
