<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0003 · Sheet import

## What was built and why this way

- **`packages/sheet-data`**: the Game compass sheet converted once into the model's shapes. `catalog.json` holds 88 games and 518 factor levels; `profile.json` holds the owner's weights, hard lines, 50 ratings, 56 personal levels and 61 shelf entries.
- **Only what was agreed is published:** titles, levels, ratings, shelf and weights. Every "why it fits", "watch out" and "why it missed" note was left out.
- **Parsed on load** through the model's schemas, so nothing downstream sees data that didn't pass them.
- **Personal factors moved to the profile.** Your aesthetic, comfortable combat and combat you dislike became overrides, not catalog levels.
- **One record per line** in the JSON, and Prettier skips these files, so a diff shows exactly which game or rating changed.
- **Conflicts resolved by the stronger fact:** Clair Obscur was both rated and on the candidate list as skipped. It is imported once, rated, on the played shelf. Bellwright is early access even though the sheet said "Out".
- **Learned weights were not imported.** They are the engine's output, so the engine recomputes them.

## Alternatives that lost

- **Keeping the conversion script in the repo:** it reads a private export that isn't in the repo, so nobody could run it. The tests lock the result instead.
- **Storing 0 for every blank:** about 2,400 more records that say nothing the engine can't assume.
- **Prettier-formatted JSON:** every record spread over six lines, making diffs hard to read.

## Concepts it relies on

- JSON modules and import attributes: https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-3.html#import-attributes
- pnpm workspace protocol: https://pnpm.io/workspaces#workspace-protocol-workspace
- `.prettierignore`: https://prettier.io/docs/ignore

## Files to read, in order

1. `packages/sheet-data/src/index.ts`
2. `packages/sheet-data/src/profile.json`, then `catalog.json` (skim)
3. `packages/sheet-data/src/sheet-data.test.ts`

## Check your understanding

1. Why does "Your aesthetic" appear in the profile's overrides and never in `catalog.json`?
2. If a later edit changed The Witcher 3's rating to 6.25, which test catches it, and why that one?
3. Why are the learned weights not part of the import?
