<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0005 · Engine learning

## What was built and why this way

- **`packages/engine`**, first half: everything scoring needs to know about a player's weights. Scoring itself is the next PR.
- **`levelsByGame`:** each game's levels for one player. An override always wins; a personal factor's level only comes from overrides.
- **`levelStrength`:** level ÷ 2, the sheet's rule, kept in one place so learning and scoring can't disagree.
- **`learnWeights`:** the sheet's ridge regression. It centres strengths and ratings, adds the learning caution to the diagonal and solves for one effect per factor, then turns rating points into score points (×12).
- **`solveLinearSystem`:** Gaussian elimination with row swaps; about forty lines instead of a maths library.
- **`usedWeights` and `blendWeight`:** half stated, half learned, where learning can soften a weight but never flip its sign. Variant weights blend with their factor's learned effect, so your female +15 becomes the sheet's 9.4.
- **Parity:** all 36 learned and blended weights match the sheet within its own rounding.
- **Coverage floors** for model and engine, checked on every test run.
- **Rule settings:** `pointsPerRatingPoint` (12) joins them, and the learning caution can no longer be 0, so learning always has an answer.

## Alternatives that lost

- **A maths library** (for example ml-matrix): one 36 × 36 solve doesn't justify a dependency.
- **Rounding like the sheet** at each step: reproduces its numbers to the decimal, but bakes a spreadsheet habit into the engine. The tests allow the sheet's rounding instead.
- **Learning variant weights separately:** the sheet has no variant data to learn them from yet.

## Concepts it relies on

- Ridge regression: https://en.wikipedia.org/wiki/Ridge_regression
- Gaussian elimination with partial pivoting: https://en.wikipedia.org/wiki/Gaussian_elimination#Partial_pivoting
- Vitest coverage thresholds: https://vitest.dev/config/coverage.html#coverage-thresholds

## Files to read, in order

1. `packages/engine/src/game-levels.ts`
2. `packages/engine/src/learning.ts`, then `linear-solve.ts`
3. `packages/engine/src/weights.ts`
4. `packages/engine/src/learning.test.ts`
5. `vitest.config.ts`

## Check your understanding

1. You stated −10 for a factor and your ratings suggest +4. What weight does scoring use, and why not +4's share?
2. Why does raising the learning caution make every learned weight smaller?
3. Does a game you never rated change your learned weights? Why?
