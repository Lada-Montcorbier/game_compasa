<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0002 · Data model

## What was built and why this way

- **`packages/model`**, the one shared definition of the data (rule 12). Every shape is a zod schema; TypeScript types are inferred from it, so the check that runs on a loaded file and the type the code sees can't drift apart.
- **Branded ids.** A `FactorId` and a `GameId` are both strings, but the compiler refuses one where the other is expected.
- **Strict objects.** An unknown field in a profile is an error, so a typo like `wieghts` fails loudly instead of being kept and ignored.
- **Built-in registry** of the sheet's 36 factors, parsed when loaded so a broken record fails the tests, not a player.
- **Rule settings** as a table of default, min and max; the band thresholds moved to the 1–10 scale (Loved 8, Liked 6, Mixed 4, to be tuned in the engine PR).
- **Migrations** that upgrade old profiles and refuse newer ones, and **reference checks** that list links to games or factors that don't exist.

## Alternatives that lost

- **Valibot** instead of zod: smaller bundle, but zod 4 is now close in size, better known and has richer refinements; one schema library either way (rule 35).
- **Plain TypeScript types with hand-written checks:** no extra dependency, but every shape written twice.
- **Veto as a factor kind** (the first draft): ties a personal judgement to a shared record.
- **Default weights in the registry:** convenient, but gives every new player the owner's taste.

## Concepts it relies on

- zod schemas and inference: https://zod.dev/basics
- zod refinements (`superRefine`): https://zod.dev/api#refinements
- Branded types: https://zod.dev/api#branded-types
- TypeScript `exactOptionalPropertyTypes`: https://www.typescriptlang.org/tsconfig/#exactOptionalPropertyTypes

## Files to read, in order

1. `packages/model/src/factor.ts`: what a factor is.
2. `packages/model/src/registry.ts`: the 36 built-in factors.
3. `packages/model/src/catalog.ts`: games and their levels.
4. `packages/model/src/profile.ts`: everything personal.
5. `packages/model/src/rule-settings.ts`, then `migrations.ts` and `references.ts`.
6. `packages/model/src/model.test.ts`: what is accepted and refused.

## Check your understanding

1. Why can't "Your aesthetic" have a level in the shared catalog, and where does its level come from instead?
2. A player on an older app version opens a profile saved by a newer one. What happens, and why is that better than loading what it can?
3. Why are the band thresholds checked together rather than each on its own range?
