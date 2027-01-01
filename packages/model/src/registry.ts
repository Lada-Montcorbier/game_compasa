// Why this file exists: the built-in factors every player starts with. They hold no weights: how
// much each factor matters is a player's own choice, stored in their profile, so a new player
// never inherits someone else's taste.
import { factorListSchema, type Factor } from './factor.ts';
import { minusFactors } from './registry/minus-factors.ts';
import { plusFactors } from './registry/plus-factors.ts';

/** Parsed at load so a typo in either list fails loudly instead of shipping. */
export const builtInFactors: readonly Factor[] = factorListSchema.parse([
  ...plusFactors,
  ...minusFactors,
]);
