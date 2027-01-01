// Why this file exists: what the engine may try when it tunes itself, and how clear a win must
// be before it switches (decision 0010). Kept small and fixed on purpose: the more settings it
// may try, the more likely one wins by luck.
import { ruleSettingOverridesSchema, type RuleSettingOverrides } from './rule-settings.ts';

export const tuningRules = {
  /** Below this, leave-one-out on so few games is mostly noise. */
  minimumRatings: 30,
  /** A candidate must get at least this many more bands right… */
  minimumGameWin: 3,
  /** …and at least this share of the rated games more, with average error no worse. */
  minimumShareWin: 0.05,
} as const;

export interface TuningCandidate {
  readonly id: string;
  readonly settings: RuleSettingOverrides;
}

export const tuningCandidates: readonly TuningCandidate[] = [
  { id: 'caution-10', settings: { learningCaution: 10 } },
  { id: 'caution-30', settings: { learningCaution: 30 } },
  { id: 'learning-slower', settings: { ratingsForEvenShare: 150 } },
  { id: 'learning-faster', settings: { ratingsForEvenShare: 16 } },
  { id: 'plays-like-10', settings: { playsLikeBonus: 10 } },
  { id: 'plays-like-30', settings: { playsLikeBonus: 30 } },
].map((candidate) => ({
  ...candidate,
  settings: ruleSettingOverridesSchema.parse(candidate.settings),
}));
