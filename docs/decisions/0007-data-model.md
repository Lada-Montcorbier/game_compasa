<!-- Why this file exists: rule 8 — the data model is what every later package reads and every player's saved file depends on, so its shape and trade-offs are written down once. -->

# 0007 · Data model: factors as records, a shared catalog, a local profile

Decided 2026-12-31. Design note: [data model](https://claude.ai/artifact/Wqej2KwJ2DEtGzyPvx6V7b).

**Context.** The sheet hard-coded 36 factors as columns, mixed one player's taste with facts about games, and could not tell a level someone typed from one a tag guessed. The app needs new categories without code changes, two or more players on one catalog, and player data that never leaves the device (decision 0003).

**Options for storing a profile.**

| Option                                     | For                                                                                | Against                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **One versioned JSON document per player** | Same file on PC and phone; export is the file itself; tiny (a few hundred ratings) | Whole document rewritten on each save, fine at this size                |
| SQLite on the device                       | Queries, partial writes                                                            | Two storage engines (Tauri and browser); migrations for data this small |
| IndexedDB records                          | Native to the web app                                                              | Not the same on the desktop; export needs its own format anyway         |

**Decision.**

- **Factors are records** (`packages/model/src/factor.ts`): id, name, description, kind (plus, soft minus, hard minus), groups, value scope, optional variants (decision 0008). Adding a category is adding a record.
- **Vetoes are a player's hard lines, not a factor kind.** One player's veto is another's mild dislike, so `profile.hardLines` lists the factors that rule a game out for that player.
- **Shared or personal values.** A shared factor has one level per game in the catalog. A personal factor (your aesthetic, combat you like or dislike) only has levels in a player's own overrides; the reference check refuses it in the catalog.
- **Weights live only in profiles.** The registry carries no default weights, so a new player never inherits someone else's taste; the sheet's weights arrive with the import as the owner's profile.
- **Every level has a source and a confidence.** Only `manual` and `sheet-import` exist; automatic sources are added with the code that fills them.
- **Rule settings are defined once** (`rule-settings.ts`) with default, min and max; a profile stores only what the player changed.
- **The profile carries `schemaVersion`.** Older versions upgrade step by step; newer ones are refused rather than guessed at. Steps only add (rule 36).

**Consequences.** The engine reads three inputs: registry, catalog, profile. A player's override always wins over the catalog. Built-in names are worded for any player ("Custom character", "Fixed protagonist"); what each player cares about inside them is expressed through variants (decision 0008).
