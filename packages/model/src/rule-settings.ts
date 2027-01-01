// Why this file exists: the sheet's rules (exceptional games, survival lens, aesthetic match,
// dealbreaker combo, bonuses, ranges, bands) carry numbers a player may want to tune. Each one is
// defined here once, with its default and allowed range, so the engine, the UI and the tests read
// the same limits (rule 12) and a profile only stores the values a player changed.
import { z } from 'zod';

interface NumberSetting {
  readonly kind: 'number';
  readonly default: number;
  readonly min: number;
  readonly max: number;
  /** Whole numbers only, e.g. a count of factors. */
  readonly integer?: true;
}

interface SwitchSetting {
  readonly kind: 'switch';
  readonly default: boolean;
}

type SettingDefinition = NumberSetting | SwitchSetting;

/**
 * Point values are in the sheet's score points; the engine's design note decides how they map to
 * the 1–10 rating. Shares are fractions of a penalty that still applies (0 = none, 1 = all).
 */
export const ruleSettingDefinitions = {
  exceptionalThreshold: { kind: 'number', default: 2, min: 1, max: 3, integer: true },
  exceptionalSoftMinusShare: { kind: 'number', default: 0.25, min: 0, max: 1 },
  survivalLensSkipsStory: { kind: 'switch', default: true },
  aestheticHardMinusShare: { kind: 'number', default: 0.5, min: 0, max: 1 },
  dealbreakerPenalty: { kind: 'number', default: -15, min: -50, max: 0 },
  playsLikeBonus: { kind: 'number', default: 20, min: 0, max: 50 },
  varietyPenalty: { kind: 'number', default: 15, min: 0, max: 50 },
  moodBonus: { kind: 'number', default: 10, min: 0, max: 30 },
  earlyAccessSpread: { kind: 'number', default: 10, min: 0, max: 30 },
  unreleasedSpread: { kind: 'number', default: 20, min: 0, max: 40 },
  /**
   * How many ratings it takes for learning to count as much as the player's stated weights.
   * The learned share is ratings ÷ (ratings + this): 50 gives 17% at 10 ratings, 50% at 50 and
   * 80% at 200 (decision 0010).
   */
  ratingsForEvenShare: { kind: 'number', default: 50, min: 1, max: 10000 },
  /** Above 0, so learning always has a single answer. */
  learningCaution: { kind: 'number', default: 3, min: 0.1, max: 100 },
  /** Turns a learned effect in rating points into score points. */
  pointsPerRatingPoint: { kind: 'number', default: 12, min: 1, max: 50 },
  /**
   * Where the sheet's bands started, in score points. Turning points into a rating uses them as
   * anchors: these points land on lovedFrom, likedFrom and mixedFrom.
   */
  lovedFromPoints: { kind: 'number', default: 68, min: -200, max: 300 },
  likedFromPoints: { kind: 'number', default: 20, min: -200, max: 300 },
  mixedFromPoints: { kind: 'number', default: 12, min: -200, max: 300 },
  lovedFrom: { kind: 'number', default: 8, min: 1, max: 10 },
  likedFrom: { kind: 'number', default: 6, min: 1, max: 10 },
  mixedFrom: { kind: 'number', default: 4, min: 1, max: 10 },
} as const satisfies Record<string, SettingDefinition>;

export type RuleSettingId = keyof typeof ruleSettingDefinitions;
export type RuleSettings = {
  [Id in RuleSettingId]: (typeof ruleSettingDefinitions)[Id]['default'] extends boolean
    ? boolean
    : number;
};

function schemaFor(definition: SettingDefinition): z.ZodType<number | boolean> {
  if (definition.kind === 'switch') return z.boolean();
  const range = z.number().min(definition.min).max(definition.max);
  return definition.integer === true ? range.int() : range;
}

const settingIds = Object.keys(ruleSettingDefinitions) as RuleSettingId[];

/** Only the settings the player changed; an absent one means "use the default". */
export type RuleSettingOverrides = { [Id in RuleSettingId]?: RuleSettings[Id] | undefined };

/**
 * The shape is built from the definitions, so TypeScript can't see it per key. `schemaFor` gives
 * a switch a boolean check and a number a range check, which is exactly `RuleSettings[Id]`.
 */
const overrideShape = Object.fromEntries(
  settingIds.map((id) => [id, schemaFor(ruleSettingDefinitions[id]).optional()]),
) as { [Id in RuleSettingId]: z.ZodOptional<z.ZodType<RuleSettings[Id]>> };

/** What a profile stores. */
export const ruleSettingOverridesSchema = z
  .strictObject(overrideShape)
  .superRefine((overrides, ctx) => {
    const merged = resolveRuleSettings(overrides);
    if (!(merged.lovedFrom > merged.likedFrom && merged.likedFrom > merged.mixedFrom)) {
      ctx.addIssue({ code: 'custom', message: 'Bands must run loved > liked > mixed' });
    }
    if (!(
      merged.lovedFromPoints > merged.likedFromPoints &&
      merged.likedFromPoints > merged.mixedFromPoints
    )) {
      ctx.addIssue({ code: 'custom', message: 'Band points must run loved > liked > mixed' });
    }
  });

/** Every setting, taking the player's value where they set one and the default elsewhere. */
export function resolveRuleSettings(overrides: RuleSettingOverrides): RuleSettings {
  const resolved: Record<string, number | boolean> = {};
  for (const id of settingIds) {
    resolved[id] = overrides[id] ?? ruleSettingDefinitions[id].default;
  }
  return resolved as RuleSettings;
}
