<!-- Why this file exists: rule 7 — everything the owner asks for is written here so nothing is lost, in the order it will be built. -->

# Roadmap

The full reasoning is in the [design note](https://claude.ai/artifact/TGfN3tiptewapiJrygRoax) and the chosen look in the [visual directions canvas](https://claude.ai/artifact/Tb2YsrMCZ9biEWdBBy6G3V). Each phase ends at a gate it must pass before the next starts.

## Phase 1 · Foundation

- [x] Repo foundation: rules, docs, tooling, CI, Verdant design tokens (#1)
- [x] Data model and factor registry: factors as records (kind, groups, value scope, owner), game values as 0–3 levels with source and confidence, player hard lines, versioned profile (#2)
- [x] Factor variants: sub-options players can weight or ignore, starting with Custom character (female, male) and Fixed protagonist (female lead, male lead) (#4)
- [x] Engine design note, approved 2027-01-01: small steps in a fixed order, a rating line fitted to each player, parity with the sheet first
- [x] Engine learning: ridge regression, blended weights, coverage floors (#5)
- [x] Engine scoring in points, matching the sheet on all 88 games (#6)
- [x] Turning points into a 1–10 rating, band and range: the average of the sheet's anchor line and a line matched to the player's spread (#7)
- [x] Import of the sheet's 50 rated games and 39 candidates as the first data and regression suite (#3)
- [x] Honest accuracy check: leave-one-out, reporting exact-band hits, within-one-band hits and average error in rating points; an accuracy floor in CI and `pnpm accuracy` comparing settings (#8)

### An engine that gets more accurate over time (approved 2027-01-01)

Design note: https://claude.ai/artifact/WieaHwCpmLYggBqcN8e4Ko. No AI; everything on the player's device; each step kept only if the accuracy check improves.

- [x] Learning grows with ratings: learned share = ratings ÷ (ratings + 50), so 50% at 50 ratings (#9)
- [x] Careful self-tuning: from 30 ratings, switch a setting only on a win of 3+ games and 5% of rated games, with average error no worse (#10)
- [x] Miss reasons in the model and engine: reason chips on a rating; a factor's chip corrects that game's level; other chips counted into factor suggestions (the prompt comes with the rating queue) (#11)
- [ ] Two new factors, Falls off late and Bugs / jank, with levels proposed for the owner to check, kept only if they help _(this PR; levels waiting for the owner's check)_
- [ ] Smart question order for the rating queue and onboarding: band edges, wide ranges, unfamiliar factor mixes first
- [ ] Newer ratings count a little more, once ratings carry real dates

**Gate:** the engine reproduces the sheet's scores, and its honest accuracy is known.

## Phase 2 · Catalog and Discover

- [ ] Catalog service: daily sync from IGDB and SteamSpy, compact catalog file for the app, rate-limited, no personal data
- [ ] Automatic factor values from Steam tags and IGDB fields (adds the mapping rule and new value sources to the model)
- [ ] Desktop shell (Tauri) and installable web app for phones, from one React codebase
- [ ] Discover screen (Verdant): list, filter bar on PC, filter sheet on phone, "why it fits you" panel
- [ ] Filters: release window (older, new, upcoming), status (released, early access, coming), shelf (not owned, wishlist, owned, playing, played, skipped), mood, hide vetoed, minimum match, price, store, single-player or co-op
- [ ] Sorting by match, confidence and "safest bet"
- [ ] Game page: match % and range, plays like and plays unlike, factor breakdown, red flags, the player's overrides
- [ ] New-release scan: flag new or newly announced games above the player's match threshold

**Gate:** the whole catalog is browsable and scored.

## Phase 3 · Learning

- [ ] Rating on a 1–10 scale in half points; bands shown as labels; both measured
- [ ] Onboarding (moved here from phase 4; design note with mockups first): genres to narrow the catalog, "hard no" chips mapped to factors, "which have you played?" then a tier list of 10–15 played games chosen to differ most, and "this or that" on unplayed games counted as appeal. Shares parts with the rate queue, "this or that" and the Steam import
- [ ] Rate queue (one game at a time, swipe or tap, keyboard shortcuts on PC)
- [ ] "This or that" pairwise choices, every fifth card in the queue
- [ ] Quick-rate list after a Steam import
- [ ] Reason chips on each rating
- [ ] Steam playtime import (public profiles)
- [ ] Bayesian weights with the player's stated weights as the prior; ordinal model for bands
- [ ] Plays-unlike penalty (similarity to games rated 3 or lower)

**Gate:** 85% exact band on games the model has not seen (leave-one-out), and the average error in rating points going down. The old gate, 90% within one band, already passed at 100% with the sheet's model, so it measured nothing.

## Phase 4 · Sharing

- [ ] Factor packs (the owner's set as "Dark fantasy RPG" first)
- [ ] Personal hard lines per player
- [ ] Profile export and import (also how data moves between PC and phone)
- [ ] Co-op match: two profiles ranked by the lower of the two scores

**Gate:** a new player gets useful picks within 10 minutes (onboarding, built in phase 3, is what this gate measures).

## Phase 5 · Later

- [ ] Custom factors made by players, once AI tags can fill their levels (until then an empty factor adds noise, not accuracy)
- [ ] AI-assisted tags for factors tags miss (mental illness themes, player-sexual romances, depressing tone), only if priced reasonably: a price per 1,000 games and a monthly cap approved first
- [ ] People-like-you signal, once enough players opt in
- [ ] Accounts and sync between devices
- [ ] Native phone apps, only if people ask for them

## Proposed, not yet approved

Ideas raised while building. Each gets a design note before any code.

- [ ] **Verdict-only games as training data:** the sheet's Played tab has 184 games with a verdict but no factor levels. Once automatic levels exist (phase 2), they become band-level training examples, nearly four times today's 50. Tied to: automatic factor values, Bayesian weights.
- [ ] **Unknown vs absent levels:** a level of 0 means "checked, not there"; a missing level should mean "nobody checked". Needed before tags fill levels automatically. Tied to: automatic factor values, score ranges.
- [ ] **Co-op verdicts:** the sheet's Co-op tab (15 games) as seed data for co-op match. Tied to: co-op match.
- [ ] **Calibration in the accuracy check:** show predicted against actual ratings per band, so "82%" can't hide a model that is always too kind. Tied to: accuracy check.
- [ ] **Recent ratings count more:** taste drifts; a gentle time decay in learning. Only worth it once ratings carry real dates (imported ones share one date). Tied to: Bayesian weights.

## Decided

| Decision                                                         | Page                                                      |
| ---------------------------------------------------------------- | --------------------------------------------------------- |
| Tauri 2 with React and TypeScript                                | [0001](decisions/0001-stack-tauri-react.md)               |
| Installable web app for phones                                   | [0002](decisions/0002-phones-installable-web-app.md)      |
| Local-first data and a small catalog service                     | [0003](decisions/0003-local-first-and-catalog-service.md) |
| Free, open source (MIT), public repo, CI release builds          | [0004](decisions/0004-open-source-and-ci.md)              |
| Ratings on 1–10 in half points, bands as labels, honest accuracy | [0005](decisions/0005-rating-scale-and-accuracy.md)       |
| Visual direction: Verdant                                        | [0006](decisions/0006-visual-direction.md)                |
| Data model: factor records, shared catalog, local profile        | [0007](decisions/0007-data-model.md)                      |
| Factor variants, scored by the best option a game offers         | [0008](decisions/0008-factor-variants.md)                 |
| Scoring engine: steps in order, fitted rating line, parity first | [0009](decisions/0009-scoring-engine.md)                  |
