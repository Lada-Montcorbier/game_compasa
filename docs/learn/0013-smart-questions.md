<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0013 · Smart question order

## What was built and why this way

- **`rankQuestions`:** orders the games a player could rate by how much their rating would teach the engine, most useful first.
- **Three signals, each from 0 to 1:**
  - **Near a band edge:** a prediction within a point of 8, 6 or 4 could land either side; one answer settles it.
  - **Unfamiliar:** 1 minus the similarity to the closest rated game; a new mix of factors teaches the most.
  - **Uncertain:** 1 minus how sure the catalog is of the game's levels, and at least 0.5 for early access.
- **Usefulness** = 0.4 × edge + 0.4 × unfamiliar + 0.2 × uncertain, from `question-rules.ts`.
- **Left out:** rated games, skipped games, games not out yet, and games a hard line rules out.
- **The same order every time:** ties go by id.
- **On your sheet,** Manor Lords comes first (near an edge, unlike your rated games, early access), then Vampyr and Pathfinder: Wrath of the Righteous.
- **First use of a level's confidence:** your approved "falls off late" and "bugs" levels keep 0.8 or 0.5, so the less sure games rank a little higher.

## Alternatives that lost

- **Ask about the highest predictions first:** pleasant, but those are the games the engine is already surest about.
- **Random order:** fair, but slow to learn.
- **Tuning the weights now:** nothing to measure them against until the rating queue collects answers.

## Concepts it relies on

- Active learning (asking for the most informative labels): https://en.wikipedia.org/wiki/Active_learning_(machine_learning)
- Uncertainty sampling: https://en.wikipedia.org/wiki/Active_learning_(machine_learning)#Query_strategies

## Files to read, in order

1. `packages/model/src/question-rules.ts`
2. `packages/engine/src/questions.ts`
3. `packages/engine/src/questions.test.ts`

## Check your understanding

1. Why does a game predicted at exactly 8 come before one predicted at 7?
2. Why would asking about your highest predictions first teach the engine little?
3. Why is a skipped game never asked about?
