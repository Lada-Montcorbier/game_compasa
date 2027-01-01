<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0010 · Careful self-tuning

## What was built and why this way

- **`tuneSettings`:** from 30 ratings, measures the current settings and six fixed alternatives leave-one-out, and returns keep, switch (with what to store) or too few ratings.
- **`chooseTuning`:** the guard, as a pure function. A candidate must get at least 3 more bands right, those 3 must be at least 5% of the rated games, and the average error must be no worse. Ties go to the smaller error, then the earlier candidate, so the answer never changes between runs.
- **`tuningCandidates` and `tuningRules`** live in the model: one list, read by the engine, the comparison and the tests (rule 12).
- **Tuned settings are kept apart** (`profile.tunedSettings`). The order is defaults, then tuned, then the player's own (`effectiveRuleSettings`), so the player's choices always win and tuning can be reset. A candidate touching a setting the player chose is never tried.
- **On your sheet it keeps the settings as built.** From a deliberately bad start (learning counting almost fully, 32 of 49) it switches to "learning-faster" (36 of 49, lower error). A full pass takes about 0.4 seconds.
- **`pnpm accuracy`** now lists every candidate tuning may try.
- The learning caution may now go up to 100 (was 20): the candidate at 30 was refused by the setting's own limit when the list was parsed.

## Alternatives that lost

- **Always take the best setting:** flips on noise; predictions would jump between visits.
- **A wide search over many settings:** the more it may try, the more likely one wins by luck.
- **Writing tuned values into the player's settings:** the player couldn't tell their choices from the engine's, or undo tuning.

## Concepts it relies on

- Multiple comparisons (why trying many settings finds lucky winners): https://en.wikipedia.org/wiki/Multiple_comparisons_problem
- Model selection by cross-validation: https://en.wikipedia.org/wiki/Cross-validation_(statistics)

## Files to read, in order

1. `packages/model/src/tuning.ts`
2. `packages/engine/src/self-tuning.ts`
3. `packages/model/src/profile.ts` (`tunedSettings`, `effectiveRuleSettings`)
4. `packages/engine/src/self-tuning.test.ts`

## Check your understanding

1. "Learning slower" gets 38 of 49 against 36. Why does tuning keep the settings as built?
2. Your friend sets the mood bonus herself. Can tuning ever change it?
3. Why does the guard ask for both 3 games and 5%, not just one of them?
