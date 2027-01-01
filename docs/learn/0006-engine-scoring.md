<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0006 · Engine scoring

## What was built and why this way

- **`scoreGame`:** the sheet's rules as small steps in a fixed order: hard lines, weighted factors, survival lens, exceptional, aesthetic match, dealbreaker, plays like, variety. Each step returns its points, and the total is their sum, so the reasons can't disagree with the score.
- **Steps are data, not sentences:** a factor id, a similar game's id, a number. The screens will word them from the dictionaries (rule 20).
- **`ruleFactors`** in the model names the factors the rules look at, by id. The survival lens fills whichever factors are in the `story` group.
- **Hard lines** rule a game out with the factor named, instead of −100.
- **Variants:** a factor counts with the best weight among the variants the game offers; an unweighted variant uses the factor's weight.
- **`scoreCatalog`** learns once and scores every game; **`scoreWithWeights`** scores with weights already decided. The accuracy check needs that split to score each game with weights learned without it.
- **Variety only for unplayed games:** a game you rated has been played, so "too close to what you're playing" doesn't apply. That is also what the sheet did (its Played check had no variety column).
- **Parity, two ways:** with the sheet's own rounded weights, all 88 games match within 0.05 points, so the rules are exact. End to end with learned weights, within 0.4 points: the sheet's rounding, added up.
- **Speed:** 50,000 games score in about half a second on the CI machine.

## Alternatives that lost

- **One big scoring function:** reasons would need their own copy of the maths.
- **Reasons as English text:** would bypass the dictionaries and make translation impossible.
- **Rounding like the sheet to hit its numbers exactly:** the rule-only test proves the logic without baking in spreadsheet rounding.

## Concepts it relies on

- Cosine similarity: https://en.wikipedia.org/wiki/Cosine_similarity
- TypeScript discriminated unions (the `kind` on each step): https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions
- `Float64Array`: https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Float64Array

## Files to read, in order

1. `packages/model/src/rule-factors.ts`
2. `packages/engine/src/score-types.ts`
3. `packages/engine/src/score-game.ts`
4. `packages/engine/src/similarity.ts`, then `score-catalog.ts`
5. `packages/engine/src/score-game.test.ts`, then `parity.test.ts`

## Check your understanding

1. Bellwright is the game you're playing. Why does Wartales lose points for variety but Enshrouded doesn't?
2. A game offers a male and a female custom character. Your friend only weighted "male" at +10 and left the factor itself at 0. What does the factor add for her at level 2?
3. Why does the rule-only parity test prove something the end-to-end one can't?
