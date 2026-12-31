// Why this file exists: the catalog and a profile are separate documents that point at each
// other's games and factors by id. These checks find links that point nowhere, and personal
// factors that wrongly appear in the shared catalog, before the engine trusts the data.
import type { Catalog } from './catalog.ts';
import type { Factor } from './factor.ts';
import type { Profile } from './profile.ts';

export interface ReferenceProblem {
  readonly where: string;
  readonly message: string;
}

export function findCatalogProblems(
  catalog: Catalog,
  factors: readonly Factor[],
): ReferenceProblem[] {
  const byId = new Map(factors.map((factor) => [factor.id, factor]));
  const problems: ReferenceProblem[] = [];
  for (const [index, value] of catalog.values.entries()) {
    const factor = byId.get(value.factorId);
    if (factor === undefined) {
      problems.push({
        where: `values.${String(index)}`,
        message: `Unknown factor ${value.factorId}`,
      });
    } else if (factor.valueScope === 'personal') {
      problems.push({
        where: `values.${String(index)}`,
        message: `${factor.id} is personal; its levels come from each player, not the catalog`,
      });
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
  const factorIds = new Set<string>(factors.map((factor) => factor.id));
  const problems: ReferenceProblem[] = [];
  const checkGame = (where: string, id: string) => {
    if (!gameIds.has(id)) problems.push({ where, message: `Unknown game ${id}` });
  };
  const checkFactor = (where: string, id: string) => {
    if (!factorIds.has(id)) problems.push({ where, message: `Unknown factor ${id}` });
  };

  for (const id of Object.keys(profile.weights)) checkFactor(`weights.${id}`, id);
  for (const [index, id] of profile.hardLines.entries())
    checkFactor(`hardLines.${String(index)}`, id);
  for (const [index, rating] of profile.ratings.entries())
    checkGame(`ratings.${String(index)}`, rating.gameId);
  for (const [index, entry] of profile.shelf.entries())
    checkGame(`shelf.${String(index)}`, entry.gameId);
  for (const [index, override] of profile.overrides.entries()) {
    checkGame(`overrides.${String(index)}`, override.gameId);
    checkFactor(`overrides.${String(index)}`, override.factorId);
  }
  return problems;
}
