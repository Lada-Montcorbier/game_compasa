<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0007 · From points to a rating

## What was built and why this way

- **`rating.ts`:** turns points into a rating out of 10, a band and a range.
- **Two lines, averaged.** One runs through the sheet's anchors (68 points → 8, 20 → 6, 12 → 4), the other is matched to the spread of the player's own ratings: their average rating at their average points, their spread against the points' spread.
- **Below 10 ratings** the anchor line is used alone; a spread measured from a handful of games jumps about.
- **The band comes from the shown value**, rounded to half points, so the app can never say "8 · Liked".
- **Ranges** convert the low and high points the same way, rounding once at the end.
- **The anchors are rule settings**, so a player's own anchors can be tuned later.

## Alternatives that lost

Measured leave-one-out on the owner's 49 rated games (decision 0009):

- **Least-squares line:** the smallest average error, but it pulls every prediction towards the average, so Loved games slip to Liked (67% bands).
- **Anchors alone:** same bands as the average, a larger average error, and nothing learned from the player.
- **Isotonic curve, thresholds fitted per player, rank matching:** all 65%; 49 games are too few for them.

## Concepts it relies on

- Regression towards the mean: https://en.wikipedia.org/wiki/Regression_toward_the_mean
- Standard deviation: https://en.wikipedia.org/wiki/Standard_deviation
- Cross-validation (leave-one-out): https://en.wikipedia.org/wiki/Cross-validation_(statistics)#Leave-one-out_cross-validation

## Files to read, in order

1. `packages/engine/src/rating.ts`
2. `packages/engine/src/score-catalog.ts` (the end, where ratings are added)
3. `packages/engine/src/rating.test.ts`
4. `docs/decisions/0009-scoring-engine.md`

## Check your understanding

1. Why does a least-squares line from points to ratings make Loved games look merely Liked?
2. A new player has rated 4 games. Which line rates their catalog, and why not the other?
3. Why is the band taken from the rounded rating instead of the exact one?
