<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0009 · Learning grows with ratings

## What was built and why this way

- **`learnedShareFor`:** how much learning counts = ratings ÷ (ratings + 50). Nothing before the first rating, 17% at 10, 50% at 50, 80% at 200, never 100%.
- **`ratingsForEvenShare`** (50) replaces the fixed `learnedShare` (0.5). It says when learning counts as much as the player's own weights.
- **Your results don't change:** at your 50 ratings the share is exactly 50%, so parity with the sheet and the accuracy floor hold (36 of 49, 0.89).
- **New players are steadier:** with 5 ratings, the weights stay much closer to what they said than a fixed 50% would allow. A test checks exactly that.

## Alternatives that lost

- **A fixed share:** too much learning from a handful of ratings, too little from hundreds.
- **Letting the self-check pick the share:** with few ratings it chases noise; that is what the careful self-tuning (next PR) is for, with its guard.

## Concepts it relies on

- Combining a prior guess with evidence (Bayesian updating): https://en.wikipedia.org/wiki/Bayesian_inference
- Shrinkage: https://en.wikipedia.org/wiki/Shrinkage_(statistics)

## Files to read, in order

1. `packages/engine/src/weights.ts`
2. `packages/model/src/rule-settings.ts` (`ratingsForEvenShare`)
3. `packages/engine/src/learning.test.ts` (the last block)

## Check your understanding

1. Your friend has rated 10 games. How much does learning count for her, and why is that safer than 50%?
2. Why can the share never reach 100%?
3. `pnpm accuracy` shows "learning barely counts" at 39 of 49. Why doesn't that settle it?
