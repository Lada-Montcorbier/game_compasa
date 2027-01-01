// Why this file exists: some rules look at particular factors (which ones make a game
// exceptional, which one is a survival builder). They are named here, by id, once, so no rule
// finds a factor by its position and the engine, the UI and the tests read the same list (rule 12).
import { z } from 'zod';
import { factorIdSchema, idSchema } from './ids.ts';

export const ruleFactorsSchema = z.strictObject({
  /** A game with at least `exceptionalThreshold` of these, at level 2 or more, is exceptional. */
  exceptionalSignals: z.array(factorIdSchema).min(1),
  /** This factor at level 2 or more makes a game exceptional by itself. */
  exceptionalMarker: factorIdSchema,
  /** This factor at level 2 or more makes the survival lens apply. */
  survivalTrigger: factorIdSchema,
  /** Under the survival lens, factors in this group count as met even when missing. */
  survivalFillsGroup: idSchema,
  /** This factor at level 2 or more keeps only part of the game's hard minuses. */
  aestheticMatch: factorIdSchema,
});
export type RuleFactors = z.infer<typeof ruleFactorsSchema>;

/** As in the sheet, whose rules used these columns. */
export const ruleFactors: RuleFactors = ruleFactorsSchema.parse({
  exceptionalSignals: ['distinct-world', 'grey-choices', 'companions'],
  exceptionalMarker: 'exceptional-craft',
  survivalTrigger: 'survival-building',
  survivalFillsGroup: 'story',
  aestheticMatch: 'own-aesthetic',
});
