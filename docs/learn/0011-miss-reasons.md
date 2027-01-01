<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0011 · Miss reasons

## What was built and why this way

- **`miss-reasons.ts` in the model:** the chips a player can give when a rating lands far from the prediction, and the two rules (ask from 2 rating points away; suggest a factor after 3 games).
- **Two kinds of chip.** "This factor was stronger / weaker than shown" names an existing factor. An idea chip names something no factor measures yet: falls off late, bugs / jank, weaker than the first, the hook carried it. The four ideas come from your sheet's own notes.
- **A rating can carry its reasons** (optional, so older profiles load). Unknown or repeated chips are refused; the reference check reports a chip naming a factor that doesn't exist.
- **`applyMissReasons`:** records the chips and moves that game's level one step for this player, as an override. No other game changes, and a level at 0 or 3 stays there. It returns a new profile and leaves the old one untouched.
- **`suggestFactors`:** counts idea chips; an idea that explained 3 or more misses becomes a suggestion, with the games named, most frequent first.
- **Learning picks the corrections up by itself:** overrides feed the levels, the levels feed learning and scoring.

## Alternatives that lost

- **Free-text reasons:** nothing to count or act on, and they'd be personal notes in the profile.
- **Changing the shared catalog level:** one player's experience of a game isn't everyone's.
- **Many chips:** YouTube's "tell us why" offers two; a long list gets skipped.

## Concepts it relies on

- Discriminated unions in zod: https://zod.dev/api#discriminated-unions
- Immutable updates (returning a new object instead of changing one): https://developer.mozilla.org/docs/Web/JavaScript/Reference/Operators/Spread_syntax

## Files to read, in order

1. `packages/model/src/miss-reasons.ts`
2. `packages/engine/src/miss-reasons.ts`
3. `packages/engine/src/miss-reasons.test.ts`

## Check your understanding

1. You explain Tainted Grail with "exceptional craft was weaker". Why does Baldur's Gate 3's score not move?
2. Why is "falls off late" a suggestion after three games rather than after one?
3. Why can "repetitive stronger" on a game already at level 3 change nothing?
