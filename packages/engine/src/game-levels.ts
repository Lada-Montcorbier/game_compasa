// Why this file exists: learning and scoring both need "how strong is each factor in this game,
// for this player". The answer combines the shared catalog with the player's overrides, so it is
// worked out here once and never by hand in either place.
import type { Catalog, Factor, FactorId, FactorLevel, GameId, Profile } from '@game-compass/model';

export interface GameLevel {
  readonly level: FactorLevel;
  /** The factor's variants the game offers, when known. */
  readonly variants?: readonly string[];
}

export type GameLevels = ReadonlyMap<FactorId, GameLevel>;

/**
 * Every game's levels for one player. A player's override always wins. A personal factor's
 * level comes only from overrides: a catalog level for one is a data error that
 * `findCatalogProblems` reports, so it is ignored here rather than trusted.
 */
export function levelsByGame(
  catalog: Catalog,
  profile: Profile,
  factors: readonly Factor[],
): ReadonlyMap<GameId, GameLevels> {
  const personal = new Set(factors.filter((f) => f.valueScope === 'personal').map((f) => f.id));
  const byGame = new Map<GameId, Map<FactorId, GameLevel>>(
    catalog.games.map((game) => [game.id, new Map()]),
  );

  for (const value of catalog.values) {
    if (personal.has(value.factorId)) continue;
    const level: GameLevel =
      value.variants === undefined
        ? { level: value.level }
        : { level: value.level, variants: value.variants };
    byGame.get(value.gameId)?.set(value.factorId, level);
  }
  for (const override of profile.overrides) {
    const levels = byGame.get(override.gameId);
    const variants = levels?.get(override.factorId)?.variants;
    levels?.set(
      override.factorId,
      variants === undefined ? { level: override.level } : { level: override.level, variants },
    );
  }
  return byGame;
}

/**
 * How much a level counts: level 2 is the full weight, level 3 one and a half times it. Kept from
 * the sheet for parity; any change must beat it in the accuracy check.
 */
export function levelStrength(level: FactorLevel): number {
  return level / 2;
}
