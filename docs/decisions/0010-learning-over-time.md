<!-- Why this file exists: rule 8 — how the engine improves after launch decides what it asks players and when it changes its own settings, so the approach is written down once. -->

# 0010 · An engine that gets more accurate over time

Decided 2027-01-01. Design note: [learning over time](https://claude.ai/artifact/WieaHwCpmLYggBqcN8e4Ko).

**Context.** About 30 variants of the engine, measured leave-one-out on the owner's 49 rated games, landed within two or three games of the built model (73% exact band). Tuning has reached what 49 hand-tagged games can tell apart; the big misses point at missing information (falls off late, bugs, weaker sequels, a hook that outweighs the minuses).

**Options.** How fast learning takes over: a fixed 50%, a share that grows with ratings, or whatever the self-check picks. How the engine tunes itself: never, always the best setting, or only on a clear win.

**Decision.**

- **An accuracy check that is always on:** leave-one-out, with a floor in CI that only goes up, and `pnpm accuracy` to compare settings side by side.
- **Learning grows with ratings:** ratings ÷ (ratings + 50), which keeps today's 50% at the owner's 50 ratings and steadies new players.
- **Self-tuning only on a clear win:** from 30 ratings, a setting must win by 3+ games and 5% of rated games, with average error no worse.
- **Misses ask why;** repeated reasons become factor suggestions. First candidates from the sheet: Falls off late, Bugs / jank.
- **Smart questions** in the rating queue and onboarding.
- **Newer ratings count a little more,** once ratings carry real dates.
- No AI, no server: everything runs on the player's device.

**Replaces a setting.** The fixed `learnedShare` setting is gone, replaced by `ratingsForEvenShare` (50). No saved profile used it yet; after release, a change like this would need a migration step.

**Consequences.** Six PRs in that order, each measured by the first. No step promises a number; the 85% goal depends most on more rated games and better levels.
