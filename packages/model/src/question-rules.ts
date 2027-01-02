// Why this file exists: how the rating queue and onboarding decide which game to ask about next
// (decision 0010). The three signals and how much each counts live here once, so the engine, the
// screens and the tests agree on what "most useful" means.

export const questionRules = {
  /** A predicted rating within this many points of a band's edge could land either side. */
  bandEdgeReach: 1,
  /** An early-access game counts at least this uncertain: it can still change a lot. */
  earlyAccessUncertainty: 0.5,
  /** How much each signal counts; they add up to 1, so usefulness runs from 0 to 1. */
  weights: {
    /** Close to a band edge: one answer settles which side. */
    nearBandEdge: 0.4,
    /** A mix of factors unlike any rated game: teaches the most new. */
    unfamiliar: 0.4,
    /** Levels the catalog isn't sure of, or a game still changing. */
    uncertain: 0.2,
  },
} as const;
