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
- **Rating:** a least-squares line from points to each player's ratings, rounded to half points and clamped to 1–10; the fixed conversion below 10 ratings.
- **Built in two PRs:** learning, then scoring.
- **The phase 3 gate changes** to 85% exact band, leave-one-out, plus the average error going down.

**Under review (2027-01-01).** Built against the sheet, the least-squares line pulls predictions towards the average: on the 49 rated games that aren't ruled out it hits 36 bands, against 41 for straight lines through the sheet's thresholds (68 → 8, 20 → 6, 12 → 4), though its average error is lower (0.74 against 0.94 rating points). The rating step waits for the owner's choice; scoring in points is built.

**Consequences.** The sheet's learned weights and scores become expected results in `packages/sheet-data`. The points thresholds (68 / 20 / 12) go away once the rating line exists; bands stay 8 / 6 / 4 on the 1–10 scale.
