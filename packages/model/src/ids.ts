// Why this file exists: ratings, overrides and factor values point at factors and games by id,
// and those links must survive renames. One id format, defined once, keeps every reference stable.
import { z } from 'zod';

/** Lowercase words joined by hyphens, e.g. `free-form-building`. Never shown to players. */
export const idSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters and digits joined by single hyphens');

export const factorIdSchema = idSchema.brand<'FactorId'>();
export type FactorId = z.infer<typeof factorIdSchema>;

export const gameIdSchema = idSchema.brand<'GameId'>();
export type GameId = z.infer<typeof gameIdSchema>;

/** True when no id appears twice; shared by every list whose entries must be distinct. */
export function hasNoRepeats(ids: readonly string[]): boolean {
  return new Set(ids).size === ids.length;
}
