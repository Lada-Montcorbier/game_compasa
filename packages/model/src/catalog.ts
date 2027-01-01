// Why this file exists: the shared catalog is the part of the data that is the same for every
// player: games and their factor levels. It never holds anything personal (rule 33).
import { z } from 'zod';
import { factorLevelSchema } from './factor.ts';
import { factorIdSchema, gameIdSchema, hasNoRepeats, idSchema } from './ids.ts';

export const releaseStatusSchema = z.enum(['released', 'early-access', 'coming']);
export type ReleaseStatus = z.infer<typeof releaseStatusSchema>;

export const gameSchema = z.strictObject({
  id: gameIdSchema,
  title: z.string().min(1).max(200),
  status: releaseStatusSchema,
  /** Calendar date in UTC, when known. Unannounced dates stay absent rather than guessed. */
  releaseDate: z.iso.date().optional(),
  igdbId: z.number().int().positive().optional(),
  steamAppId: z.number().int().positive().optional(),
});
export type Game = z.infer<typeof gameSchema>;

/**
 * Where a level came from. Only the sources that exist today are allowed; automatic sources
 * (Steam tags, IGDB fields, AI tags) are added when the code that fills them is built.
 */
export const valueSourceSchema = z.enum(['manual', 'sheet-import']);
export type ValueSource = z.infer<typeof valueSourceSchema>;

export const factorValueSchema = z.strictObject({
  gameId: gameIdSchema,
  factorId: factorIdSchema,
  level: factorLevelSchema,
  /** Which of the factor's variants this game offers; only for factors that define variants. */
  variants: z
    .array(idSchema)
    .min(1)
    .refine(hasNoRepeats, { error: 'Variants must not repeat' })
    .optional(),
  source: valueSourceSchema,
  /** 0–1. Low confidence widens a game's score range instead of being trusted blindly. */
  confidence: z.number().min(0).max(1),
});
export type FactorValue = z.infer<typeof factorValueSchema>;

export const catalogSchema = z
  .strictObject({
    games: z.array(gameSchema),
    values: z.array(factorValueSchema),
  })
  .superRefine((catalog, ctx) => {
    const gameIds = new Set<string>();
    for (const [index, game] of catalog.games.entries()) {
      if (gameIds.has(game.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['games', index, 'id'],
          message: `Duplicate game id ${game.id}`,
        });
      }
      gameIds.add(game.id);
    }
    const pairs = new Set<string>();
    for (const [index, value] of catalog.values.entries()) {
      if (!gameIds.has(value.gameId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['values', index, 'gameId'],
          message: `Unknown game ${value.gameId}`,
        });
      }
      const pair = `${value.gameId}/${value.factorId}`;
      if (pairs.has(pair)) {
        ctx.addIssue({
          code: 'custom',
          path: ['values', index],
          message: `Two levels for ${pair}`,
        });
      }
      pairs.add(pair);
    }
  });
export type Catalog = z.infer<typeof catalogSchema>;
