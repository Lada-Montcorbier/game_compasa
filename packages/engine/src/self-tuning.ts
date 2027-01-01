// Why this file exists: lets the engine improve its own settings as ratings pile up, without
// chasing noise. It measures a small fixed set of alternatives leave-one-out and switches only on
// a clear win (decision 0010). The player's own settings are never touched.
import {
  tuningCandidates,
  tuningRules,
  type Catalog,
  type Factor,
  type Profile,
  type RuleFactors,
  type RuleSettingOverrides,
  type TuningCandidate,
} from '@game-compass/model';
import { leaveOneOut, type AccuracyReport } from './accuracy.ts';

export type TuningDecision =
  | { readonly kind: 'too-few-ratings'; readonly ratingCount: number }
  | { readonly kind: 'keep'; readonly current: AccuracyReport }
  | {
      readonly kind: 'switch';
      readonly candidateId: string;
      /** What to store as the profile's tuned settings. */
      readonly settings: RuleSettingOverrides;
      readonly current: AccuracyReport;
      readonly chosen: AccuracyReport;
    };

export function tuneSettings(
  catalog: Catalog,
  profile: Profile,
  factors: readonly Factor[],
  ruleFactors: RuleFactors,
  candidates: readonly TuningCandidate[] = tuningCandidates,
): TuningDecision {
  const ratingCount = profile.ratings.length;
  if (ratingCount < tuningRules.minimumRatings) return { kind: 'too-few-ratings', ratingCount };

  const tuned = profile.tunedSettings?.settings ?? {};
  const own = new Set(Object.keys(profile.ruleSettings));
  const measure = (settings: RuleSettingOverrides) =>
    leaveOneOut(catalog, profile, factors, ruleFactors, { ...settings, ...profile.ruleSettings });

  const current = measure(tuned);
  const measured = candidates
    // A setting the player chose themselves is theirs; tuning never tries to change it.
    .filter((candidate) => Object.keys(candidate.settings).every((key) => !own.has(key)))
    .map((candidate) => {
      const settings = { ...tuned, ...candidate.settings };
      return { id: candidate.id, settings, report: measure(settings) };
    });

  const winner = chooseTuning(current, measured);
  return winner === undefined
    ? { kind: 'keep', current }
    : {
        kind: 'switch',
        candidateId: winner.id,
        settings: winner.settings,
        current,
        chosen: winner.report,
      };
}

/**
 * The candidate that wins clearly: at least `minimumGameWin` more bands right, and that many
 * making up at least `minimumShareWin` of the games, with average error no worse. Among several,
 * the most bands, then the smaller error, then the earlier in the list, so the choice is the same
 * on every run.
 */
export function chooseTuning<T extends { readonly report: AccuracyReport }>(
  current: AccuracyReport,
  measured: readonly T[],
): T | undefined {
  const baseHits = bandsRight(current);
  const clearWins = measured.filter(({ report }) => {
    const gain = bandsRight(report) - baseHits;
    return (
      gain >= tuningRules.minimumGameWin &&
      gain / Math.max(1, report.games) >= tuningRules.minimumShareWin &&
      report.averageError <= current.averageError
    );
  });
  let best: T | undefined;
  for (const candidate of clearWins) {
    if (
      best === undefined ||
      bandsRight(candidate.report) > bandsRight(best.report) ||
      (bandsRight(candidate.report) === bandsRight(best.report) &&
        candidate.report.averageError < best.report.averageError)
    ) {
      best = candidate;
    }
  }
  return best;
}

function bandsRight(report: AccuracyReport): number {
  return report.predictions.filter((p) => p.ratedBand === p.predictedBand).length;
}
