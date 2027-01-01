<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0004 · Factor variants

## What was built and why this way

- **Variants on a factor** (`packages/model/src/factor.ts`): an optional list of two to eight options, each with an id and a name.
- **A game's level names what it offers** (`catalog.ts`): e.g. a custom character creatable as `female` and `male`.
- **Per-variant weights in the profile** (`profile.ts`): optional, so a player who doesn't care sets nothing new and older profiles still load.
- **Reference checks** now report a variant a factor doesn't define, in the catalog and in a profile.
- **The sheet import** gained "female" on 50 custom-character levels, "male lead" on 17 fixed-protagonist levels, and the owner's weights: female +15, male 0, male lead −10, female lead 0.
- **The built-in list split in two** (pluses, minuses) to stay under about 300 lines a file, and `owner` was removed until custom factors return.
- **One shared "no repeats" check** in `ids.ts`, now used twice (rule 13).

## Alternatives that lost

- **Separate factors per option:** double counting for a game that offers both.
- **A protagonist field on the game:** special code for one case.
- **Requiring a variant list on every level of a variant factor:** the sheet can't say whether men were creatable too, so "unknown" must stay allowed.

## Concepts it relies on

- zod refinements: https://zod.dev/api#refinements
- zod optional fields: https://zod.dev/api#optionals
- TypeScript optional chaining (`?.`) and nullish coalescing (`??`): https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html

## Files to read, in order

1. `packages/model/src/factor.ts`
2. `packages/model/src/registry/plus-factors.ts` (Custom character) and `minus-factors.ts` (Fixed protagonist)
3. `packages/model/src/catalog.ts`, then `profile.ts`
4. `packages/model/src/references.ts`
5. `packages/model/src/variants.test.ts`

## Check your understanding

1. A game lets you create a man or a woman. You weight female +15 and male 0; your friend weights male +10. What does each of you score on that factor, and why?
2. Why does a profile saved before this release still load?
3. Why is a level on Custom character allowed to have no variants at all?
