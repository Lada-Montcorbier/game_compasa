<!-- Why this file exists: rule 8 — what the engine predicts, and how its accuracy is measured, shapes every later model choice. -->

# 0005 · Ratings on 1–10 in half points, bands as labels

Decided 2026-12-31.

**Context.** The Game compass sheet predicted four bands (Loved, Liked, Mixed, Disliked) and reported 82% band hits. That figure was measured on the same 50 games the weights were learned from, so it overstates accuracy on new games.

**Options.**

| Option                                                              | For                                                                                                                               | Against                                                                                                                 |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Predict the 1–10 rating in half points (20 steps); derive bands** | Every rating teaches the model; ranges come naturally; pairwise choices fit; average error shows progress the band hit rate hides | Can look more precise than ratings are, so the app shows ranges, not decimals                                           |
| Predict bands directly                                              | Matches how players talk; a simple metric                                                                                         | A 6.5 and a 7.9 count the same; four classes are hard to learn from about 50 games; half a point of mood decides a band |

**Decision.** Predict 1–10 in half points, show bands as labels, and measure both.

**Measured honestly.** Accuracy is always leave-one-out: each game is predicted by a model trained without it. Reported: exact-band hits, within-one-band hits, and average error in rating points. The phase 3 gate is 90% within one band.
