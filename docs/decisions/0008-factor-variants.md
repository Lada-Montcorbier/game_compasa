<!-- Why this file exists: rule 8 — variants change how factors are stored and scored, so the choice and its trade-off are written down once. -->

# 0008 · Factor variants

Decided 2027-01-01. Design note: [factor variants](https://claude.ai/artifact/8gMbXxme5WavpJqoS8z8Ma).

**Context.** Neutral names ("Custom character", "Fixed protagonist") lost what the owner's sheet measured: creating a woman (+15) and a fixed male lead (−10). Other players care about the same factors differently, or not at all.

**Options.**

| Option                          | For                                                                      | Against                                                           |
| ------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Separate factors per option     | No new concept                                                           | A game with both options counts twice; the factor list grows fast |
| **Variants on a factor**        | Counted once; players who don't care change nothing; new splits are data | One more concept                                                  |
| A protagonist field on the game | Precise                                                                  | Special engine code for one case; doesn't generalise (rule 11)    |

**Decision.** Variants on a factor. A factor may define variants; a game's level names the variants it offers; a profile may weight single variants, and a variant without its own weight uses the factor's. The engine scores a factor with the best weight among the variants the game offers, because the player picks the option that suits them. First used on Custom character (female, male) and Fixed protagonist (female lead, male lead).

**Also decided.** Player-made custom factors wait for AI tags (phase 5): until something can fill their levels, an empty factor adds noise. The unused `owner` field is removed and returns with them.

**Consequences.** All new fields are optional, so profiles saved before this still load. The sheet import records "female" on every custom-character level (the sheet only checked for a heroine) and "male lead" on every fixed-protagonist level.
