<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0008 · Accuracy check

## What was built and why this way

- **`leaveOneOut`:** for each rated game, hides its rating, learns from the rest, scores everything, fits the rating scale on the rest, and predicts the hidden game. Reported: exact band, within one band, average error in rating points.
- **Confirmed in the engine:** 36 of 49 bands (73%), all within one band, 0.89 points of average error, in about a tenth of a second.
- **An accuracy floor** in `accuracy.test.ts`: CI fails if the engine gets less right on the sheet than today. Like the coverage floors, it only goes up.
- **`pnpm accuracy`:** a table of settings side by side, each measured the same way. Adding an idea is adding a row.
- **Variety now also skips games shelved as played,** not only rated ones. Hiding a rating for the check doesn't hide the fact the game was played.

## What the comparison shows today

Stated weights only reaches 39 of 49 but with a larger error (0.95); learning at 25% reaches 38 with the same error (0.90). Both are within three games, close to noise. The approved self-tuning rule (3+ games and 5%, error no worse) would not switch to either, which is what it is for.

## Alternatives that lost

- **Measuring on the games the engine learned from:** flattering; the sheet's 82% was measured that way.
- **A notebook outside the repo:** nobody can rerun it, and it drifts from the engine.
- **A separate TypeScript runner for the script:** Node runs TypeScript directly with type stripping, so no new dependency.

## Concepts it relies on

- Leave-one-out cross-validation: https://en.wikipedia.org/wiki/Cross-validation_(statistics)#Leave-one-out_cross-validation
- Node type stripping: https://nodejs.org/api/typescript.html#type-stripping
- Overfitting to a test set: https://en.wikipedia.org/wiki/Overfitting

## Files to read, in order

1. `packages/engine/src/accuracy.ts`
2. `packages/engine/src/accuracy.test.ts`
3. `scripts/accuracy.ts`, then run `pnpm accuracy`

## Check your understanding

1. Why does changing Skyrim's rating not change Skyrim's own prediction in the check?
2. "Stated weights only" wins 39 to 36. Why isn't that enough to switch?
3. Why is the accuracy floor a test, not a number in a document?
