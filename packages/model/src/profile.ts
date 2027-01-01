// Why this file exists: the profile is everything personal about one player: weights, hard lines,
// rule settings, ratings, overrides and shelf. It stays on their device as one versioned JSON
// document, which is also the file they export to move between PC and phone.
import { z } from 'zod';
import { factorLevelSchema } from './factor.ts';
import { factorIdSchema, gameIdSchema, idSchema } from './ids.ts';
import { missReasonsSchema } from './miss-reasons.ts';
import {
  resolveRuleSettings,
  ruleSettingOverridesSchema,
  type RuleSettings,
} from './rule-settings.ts';

/** 1–10 in half points: 20 steps, matching how players already rate (6.5, 7.5). */
export const ratingValueSchema = z.number().min(1).max(10).multipleOf(0.5);

export const ratingSchema = z.strictObject({
  gameId: gameIdSchema,
  rating: ratingValueSchema,
  /** UTC timestamp (rule 39). */
  ratedAt: z.iso.datetime(),
  /** Why it landed far from the prediction, when the player said. Optional in version 1. */
  reasons: missReasonsSchema.optional(),
});
export type Rating = z.infer<typeof ratingSchema>;

/** A player's own level for one factor in one game. Always wins over the shared catalog. */
export const overrideSchema = z.strictObject({
  gameId: gameIdSchema,
  factorId: factorIdSchema,
  level: factorLevelSchema,
});
export type Override = z.infer<typeof overrideSchema>;

/** "Not owned" is simply the absence of a shelf entry. */
export const shelfStatusSchema = z.enum(['wishlist', 'owned', 'playing', 'played', 'skipped']);
export type ShelfStatus = z.infer<typeof shelfStatusSchema>;

export const shelfEntrySchema = z.strictObject({
  gameId: gameIdSchema,
  status: shelfStatusSchema,
});
export type ShelfEntry = z.infer<typeof shelfEntrySchema>;

const weightSchema = z.number().min(-50).max(50);

/** Bump only together with a migration step in migrations.ts. */
export const currentProfileVersion = 1;

export const profileSchema = z
  .strictObject({
    schemaVersion: z.literal(currentProfileVersion),
    /** How much each factor matters to this player. A factor with no weight starts at 0. */
    weights: z.record(factorIdSchema, weightSchema),
    /**
     * Weights for single variants, e.g. a female custom character +15, a male one 0. A variant
     * left out uses its factor's weight. Added in version 1 as optional, so older files load.
     */
    variantWeights: z.record(factorIdSchema, z.record(idSchema, weightSchema)).optional(),
    /** Factors that rule a game out entirely for this player, whatever else it does well. */
    hardLines: z.array(factorIdSchema),
    /** Settings the player changed themselves. They always win. */
    ruleSettings: ruleSettingOverridesSchema,
    /**
     * Settings the engine chose for itself after a clear win in the accuracy check (decision
     * 0010). Kept apart so the player's own choices always win and tuning can be reset. Added in
     * version 1 as optional, so older files load.
     */
    tunedSettings: z
      .strictObject({
        settings: ruleSettingOverridesSchema,
        /** How many ratings the win was measured on. */
        ratingCount: z.number().int().nonnegative(),
      })
      .optional(),
    ratings: z.array(ratingSchema),
    overrides: z.array(overrideSchema),
    shelf: z.array(shelfEntrySchema),
  })
  .superRefine((profile, ctx) => {
    const once = <T>(items: readonly T[], key: (item: T) => string, path: string, what: string) => {
      const seen = new Set<string>();
      for (const [index, item] of items.entries()) {
        const id = key(item);
        if (seen.has(id))
          ctx.addIssue({
            code: 'custom',
            path: [path, index],
            message: `${what} ${id} appears twice`,
          });
        seen.add(id);
      }
    };
    once(profile.hardLines, (id) => id, 'hardLines', 'Hard line');
    once(profile.ratings, (r) => r.gameId, 'ratings', 'Rating for');
    once(profile.overrides, (o) => `${o.gameId}/${o.factorId}`, 'overrides', 'Override for');
    once(profile.shelf, (s) => s.gameId, 'shelf', 'Shelf entry for');
  });
export type Profile = z.infer<typeof profileSchema>;

/** A new player's starting point: no weights, no hard lines, every rule at its default. */
export function emptyProfile(): Profile {
  return {
    schemaVersion: currentProfileVersion,
    weights: {},
    hardLines: [],
    ruleSettings: {},
    ratings: [],
    overrides: [],
    shelf: [],
  };
}

/** Every rule setting in force: defaults, then what the engine tuned, then the player's own. */
export function effectiveRuleSettings(profile: Profile): RuleSettings {
  return resolveRuleSettings({ ...profile.tunedSettings?.settings, ...profile.ruleSettings });
}
