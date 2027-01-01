<!-- Why this file exists: rule 8 — the engine decides every prediction the app shows, so its shape, its starting point and how it is judged are written down once. -->

# 0009 · Scoring engine

Decided 2027-01-01. Design note: [scoring engine](https://claude.ai/artifact/NPYAbdbZKub5gUy4sBH3im).

**Context.** The sheet scores games in points with no fixed meaning as a rating, finds factors by column number, and reports 82% band hits measured on the games it learned from. Re-run honestly (leave-one-out), it reaches 73% exact band and 100% within one band.

**Options.** Shape: one scoring function; small steps in a fixed order; rules as data run by an interpreter. Rating: a fixed 12 points per rating point; a line fitted to each player's ratings; a fitted curve.

**Decision.**

- **Small steps in a fixed order**, each a pure function returning its points and its reason, so "why it fits you" comes free and each rule is tested alone. An interpreter for nine rules would be over-engineered.
- **Parity with the sheet first**, quirks included (levels count half; the survival lens ignores free-form building). Any change after that must beat it in the accuracy check.
- **Rules find factors by id**, from one map in the model package, never by position.
- **Hard lines rule a game out** with the factor named, instead of a −100 score.
- **Variants:** a factor counts with the best weight among the variants the game offers.
- **Learning:** the sheet's ridge regression with its own small solver (no maths library), blended 50/50 with stated weights; learning may soften a stated weight but never flip its sign, for variants too.
- **Rating:** first decided as a least-squares line; revised below.
- **Built in two PRs:** learning, then scoring.
- **The phase 3 gate changes** to 85% exact band, leave-one-out, plus the average error going down.

**Rating, revised (2027-01-01).** Built against the sheet, the least-squares line pulled predictions towards the average. Seven ways of turning points into a rating were measured leave-one-out on the 49 rated games that aren't ruled out, with bands taken from the shown half-point rating:

| Conversion                                                          | Band hits       | Average error |
| ------------------------------------------------------------------- | --------------- | ------------- |
| **Average of the anchor line and the spread-matched line**          | **36/49 (73%)** | **0.90**      |
| Straight lines through the sheet's anchors (68 → 8, 20 → 6, 12 → 4) | 36/49 (73%)     | 1.00          |
| Line matched to the spread of the player's ratings                  | 33/49 (67%)     | 0.90          |
| Least-squares line (the first choice)                               | 33/49 (67%)     | 0.85          |
| Isotonic curve; thresholds fitted per player; rank matching         | 32/49 (65%)     | 0.85–1.16     |

The average is chosen: tied on bands with the anchors, closer on the number, and half of it adapts to each player. Below 10 ratings the anchor line is used alone. The anchors are rule settings. A difference of one to three games out of 49 is close to noise; larger gains have to come from the points, not the conversion.

**Consequences.** The sheet's learned weights and scores become expected results in `packages/sheet-data`. The points thresholds (68 / 20 / 12) stay, as the anchors of the rating; bands are 8 / 6 / 4 on the 1–10 scale, taken from the shown rating.
