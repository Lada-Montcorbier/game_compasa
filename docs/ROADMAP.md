<!-- Why this file exists: rule 7 — everything the owner asks for is written here so nothing is lost, in the order it will be built. -->

# Roadmap

The full reasoning is in the [design note](https://claude.ai/artifact/TGfN3tiptewapiJrygRoax) and the chosen look in the [visual directions canvas](https://claude.ai/artifact/Tb2YsrMCZ9biEWdBBy6G3V). Each phase ends at a gate it must pass before the next starts.

## Phase 1 · Foundation

- [x] Repo foundation: rules, docs, tooling, CI, Verdant design tokens (#1)
- [ ] Data model and factor registry: factors as records (kind, groups, value scope, owner), game values as 0–3 levels with source and confidence, player hard lines, versioned profile (#2)
- [ ] Engine package ported from the Game compass sheet: hard lines and vetoes, weighted taste model, interacting rules (exceptional, survival lens, aesthetic match, dealbreaker combo), plays-like similarity, mood, variety, early-access and unreleased ranges
- [ ] Import of the sheet's 50 rated games and 39 candidates as the first data and regression suite _(this PR)_
- [ ] Honest accuracy check: leave-one-out, reporting exact-band hits, within-one-band hits and average error in rating points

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
- [ ] Rate queue (one game at a time, swipe or tap, keyboard shortcuts on PC)
- [ ] "This or that" pairwise choices, every fifth card in the queue
- [ ] Quick-rate list after a Steam import
- [ ] Reason chips on each rating
- [ ] Steam playtime import (public profiles)
- [ ] Bayesian weights with the player's stated weights as the prior; ordinal model for bands
- [ ] Plays-unlike penalty (similarity to games rated 3 or lower)

**Gate:** 90% of predictions within one band, on games the model has not seen.

## Phase 4 · Sharing

- [ ] Onboarding quiz so a new player gets useful picks before rating anything
- [ ] Factor packs (the owner's set as "Dark fantasy RPG" first)
- [ ] Personal hard lines per player
- [ ] Profile export and import (also how data moves between PC and phone)
- [ ] Co-op match: two profiles ranked by the lower of the two scores

**Gate:** a new player gets useful picks within 10 minutes.

## Phase 5 · Later

- [ ] Custom factors made by players, once AI tags can fill their levels (until then an empty factor adds noise, not accuracy)
- [ ] AI-assisted tags for factors tags miss (mental illness themes, player-sexual romances, depressing tone), only if priced reasonably: a price per 1,000 games and a monthly cap approved first
- [ ] People-like-you signal, once enough players opt in
- [ ] Accounts and sync between devices
- [ ] Native phone apps, only if people ask for them

## Proposed, not yet approved

Ideas raised while building. Each gets a design note before any code.

- [ ] **Factor variants** (owner's request): sub-options under a factor that players can weight or ignore, starting with Custom character (female, male) and Fixed protagonist (female lead, male lead). Design note: https://claude.ai/artifact/8gMbXxme5WavpJqoS8z8Ma. Tied to: data model, sheet import, engine port, onboarding quiz, factor packs.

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
