// Why this file exists: the catalog and a profile are separate documents that point at each
// other's games, factors and variants by id. These checks find links that point nowhere, and
// personal factors that wrongly appear in the shared catalog, before the engine trusts the data.
import type { Catalog } from './catalog.ts';
import type { Factor } from './factor.ts';
import type { Profile } from './profile.ts';

export interface ReferenceProblem {
  readonly where: string;
  readonly message: string;
}

/** Variant ids the factor doesn't define. A factor without variants defines none. */
function unknownVariants(factor: Factor, ids: Iterable<string>): string[] {
  const known = new Set(factor.variants?.map((variant) => variant.id));
  return [...ids].filter((id) => !known.has(id));
}

export function findCatalogProblems(
  catalog: Catalog,
  factors: readonly Factor[],
): ReferenceProblem[] {
  const byId = new Map(factors.map((factor) => [factor.id, factor]));
  const problems: ReferenceProblem[] = [];
  for (const [index, value] of catalog.values.entries()) {
    const where = `values.${String(index)}`;
    const factor = byId.get(value.factorId);
    if (factor === undefined) {
      problems.push({ where, message: `Unknown factor ${value.factorId}` });
      continue;
    }
    if (factor.valueScope === 'personal') {
      problems.push({
        where,
        message: `${factor.id} is personal; its levels come from each player, not the catalog`,
      });
    }
    for (const id of unknownVariants(factor, value.variants ?? [])) {
      problems.push({ where, message: `${factor.id} has no variant ${id}` });
    }
  }
  return problems;
}

export function findProfileProblems(
  profile: Profile,
  catalog: Catalog,
  factors: readonly Factor[],
): ReferenceProblem[] {
  const gameIds = new Set<string>(catalog.games.map((game) => game.id));
  const byId = new Map<string, Factor>(factors.map((factor) => [factor.id, factor]));
  const problems: ReferenceProblem[] = [];
  const checkGame = (where: string, id: string) => {
    if (!gameIds.has(id)) problems.push({ where, message: `Unknown game ${id}` });
  };
  const checkFactor = (where: string, id: string) => {
    if (!byId.has(id)) problems.push({ where, message: `Unknown factor ${id}` });
  };

  for (const id of Object.keys(profile.weights)) checkFactor(`weights.${id}`, id);
  for (const [factorId, weights] of Object.entries(profile.variantWeights ?? {})) {
    const where = `variantWeights.${factorId}`;
    const factor = byId.get(factorId);
    if (factor === undefined) {
      checkFactor(where, factorId);
      continue;
    }
    for (const id of unknownVariants(factor, Object.keys(weights))) {
      problems.push({ where, message: `${factorId} has no variant ${id}` });
    }
  }
  for (const [index, id] of profile.hardLines.entries()) {
    checkFactor(`hardLines.${String(index)}`, id);
  }
  for (const [index, rating] of profile.ratings.entries()) {
    checkGame(`ratings.${String(index)}`, rating.gameId);
    for (const reason of rating.reasons ?? []) {
      if (reason.kind === 'factor')
        checkFactor(`ratings.${String(index)}.reasons`, reason.factorId);
    }
  }
  for (const [index, entry] of profile.shelf.entries()) {
    checkGame(`shelf.${String(index)}`, entry.gameId);
  }
  for (const [index, override] of profile.overrides.entries()) {
    checkGame(`overrides.${String(index)}`, override.gameId);
    checkFactor(`overrides.${String(index)}`, override.factorId);
  }
  return problems;
}
