// Why this file exists: a factor is one reason a player may like or dislike a game. Factors are
// records, not code, so a new category is a new record and nothing else changes.
import { z } from 'zod';
import { factorIdSchema, hasNoRepeats, idSchema } from './ids.ts';

/**
 * How a factor pushes a score. A hard minus also counts towards the "dealbreaker combo" rule.
 * Whether a factor is a veto is each player's choice (their hard lines), not part of the factor.
 */
export const factorKindSchema = z.enum(['plus', 'soft-minus', 'hard-minus']);
export type FactorKind = z.infer<typeof factorKindSchema>;

/**
 * Where a game's level for this factor comes from. A shared factor (dark tone, top-down view)
 * has one level per game for everyone. A personal factor (your aesthetic, combat you dislike)
 * only means something to one player, so its levels come from that player alone.
 */
export const valueScopeSchema = z.enum(['shared', 'personal']);
export type ValueScope = z.infer<typeof valueScopeSchema>;

/**
 * An option inside a factor that some players care about and others don't, e.g. which sex a
 * custom character can be. A player who weights no variant is scored on the factor alone.
 */
export const variantSchema = z.strictObject({
  id: idSchema,
  name: z.string().min(1).max(40),
});
export type Variant = z.infer<typeof variantSchema>;

export const factorSchema = z.strictObject({
  id: factorIdSchema,
  name: z.string().min(1).max(60),
  description: z.string().min(1).max(200),
  kind: factorKindSchema,
  /** Free tags used by moods and filters, e.g. `survival`, `story`, `tactics`. */
  groups: z.array(idSchema).max(8),
  valueScope: valueScopeSchema,
  variants: z
    .array(variantSchema)
    .min(2)
    .max(8)
    .refine((variants) => hasNoRepeats(variants.map((v) => v.id)), {
      error: 'Variant ids must not repeat',
    })
    .optional(),
});
export type Factor = z.infer<typeof factorSchema>;

/** The 0–3 strength of a factor in a game: absent, slight, clear, defining. */
export const factorLevelSchema = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);
export type FactorLevel = z.infer<typeof factorLevelSchema>;

/** A list of factors whose ids must not repeat. */
export const factorListSchema = z.array(factorSchema).superRefine((factors, ctx) => {
  const seen = new Set<string>();
  for (const [index, factor] of factors.entries()) {
    if (seen.has(factor.id)) {
      ctx.addIssue({
        code: 'custom',
        path: [index, 'id'],
        message: `Duplicate factor id ${factor.id}`,
      });
    }
    seen.add(factor.id);
  }
});
