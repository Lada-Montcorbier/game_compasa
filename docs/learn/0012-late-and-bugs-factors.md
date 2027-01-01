<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0012 · Falls off late and Bugs / jank

## What was built and why this way

- **Two new soft-minus factors**, the first that came from miss reasons: **Falls off late** (a rushed, repetitive or empty late game) and **Bugs / jank** (crashes, broken quests, rough edges). A game still gets forgiven for them if it's exceptional, like any soft minus.
- **Proposed levels for 82 of the 88 games**, stored as `manual` with the confidence I have: 0.8 for the 27 I'm sure of, 0.5 for the 55 to check. The four unreleased games and two 2026 releases I can't judge have none.
- **No stated weight.** Learning decides from your ratings until you set one yourself.
- **The two ideas left the chip list**, since they are factors now; "weaker than the first" and "the hook carried it" stay.
- **Tests that compare with the sheet use the sheet's own 36 factors** (`sheetFactorIds`): the sheet never knew the new ones, and adding them changes even "plays like" similarity.

## What it measured

| Setup                                        | Bands right | Error    |
| -------------------------------------------- | ----------- | -------- |
| Without the new factors                      | 36/49       | 0.89     |
| **With them, learning decides (as shipped)** | **36/49**   | **0.87** |
| Both at −10                                  | 39/49       | 0.98     |
| Falls off −15, bugs −5                       | 40/49       | 0.94     |

Shipped as the setup that is better on one measure and no worse on the other. All of it is flattering: for rated games, some levels were chosen knowing they were misses.

## Alternatives that lost

- **Picking the weights with the best band count:** 40 of 49 looks good, but the average error gets worse, and choosing among many setups finds luck.
- **Leaving the factors out until levels are checked:** the engine couldn't start learning from them.

## Concepts it relies on

- Data leakage (why these numbers flatter): https://en.wikipedia.org/wiki/Leakage_(machine_learning)

## Files to read, in order

1. `packages/model/src/registry/minus-factors.ts` (the last two)
2. `packages/sheet-data/src/catalog.json` (the lines with `"source": "manual"`)
3. `packages/sheet-data/src/expected.ts` (`sheetFactorIds`)

## Check your understanding

1. Why do the sheet-matching tests leave the new factors out?
2. Why would a −10 weight on both factors not be a fair pick from this table?
3. What would make the measurement of these factors fair?
