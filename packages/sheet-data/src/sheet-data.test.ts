// Why this file exists: locks the imported sheet to what the sheet held, so a later edit that
// drops a game, a rating or a level fails here instead of quietly shifting the engine's results.
import {
  builtInFactors,
  factorIdSchema,
  findCatalogProblems,
  findProfileProblems,
} from '@game-compass/model';
import { describe, expect, it } from 'vitest';
import { sheetCatalog, sheetProfile } from './index.ts';

const gameIds = new Set(sheetCatalog.games.map((game) => game.id));
const level = (gameId: string, factorId: string) =>
  sheetCatalog.values.find((v) => v.gameId === gameId && v.factorId === factorId)?.level;
const rating = (gameId: string) => sheetProfile.ratings.find((r) => r.gameId === gameId)?.rating;
const shelf = (gameId: string) => sheetProfile.shelf.find((s) => s.gameId === gameId)?.status;

describe('imported sheet', () => {
  it('holds every game once: 50 rated and 38 candidates (one candidate was also rated)', () => {
    expect(sheetCatalog.games).toHaveLength(88);
    expect(gameIds.size).toBe(88);
    expect(sheetProfile.ratings).toHaveLength(50);
  });

  it('has no link to a game or factor that does not exist', () => {
    expect(findCatalogProblems(sheetCatalog, builtInFactors)).toEqual([]);
    expect(findProfileProblems(sheetProfile, sheetCatalog, builtInFactors)).toEqual([]);
  });

  it('keeps personal factors in the profile, never in the shared catalog', () => {
    const personal = new Set(
      builtInFactors.filter((f) => f.valueScope === 'personal').map((f) => f.id),
    );
    expect(sheetCatalog.values.some((value) => personal.has(value.factorId))).toBe(false);
    expect(sheetProfile.overrides.every((override) => personal.has(override.factorId))).toBe(true);
  });

  it('carries the sheet’s stated weights and hard lines', () => {
    expect(sheetProfile.weights[factorIdSchema.parse('mmo-traits')]).toBe(-30);
    expect(sheetProfile.weights[factorIdSchema.parse('free-form-building')]).toBe(10);
    expect(sheetProfile.hardLines).toEqual(['mental-illness-themes', 'slasher-horror']);
  });

  it('keeps spot-checked games as the sheet had them', () => {
    expect(rating('dragon-age-origins')).toBe(10);
    expect(rating('the-witcher-3')).toBe(6.5);
    expect(level('baldurs-gate-3', 'companions')).toBe(3);
    expect(shelf('bellwright')).toBe('playing');
    expect(shelf('mount-blade-ii-bannerlord')).toBe('owned');
    expect(sheetCatalog.games.find((g) => g.id === 'bellwright')?.status).toBe('early-access');
  });

  it('records the protagonist variants the sheet measured, and her weights for them', () => {
    const variantsOf = (factorId: string) =>
      sheetCatalog.values.filter((v) => v.factorId === factorId).map((v) => v.variants);
    expect(variantsOf('custom-character')).toHaveLength(50);
    expect(variantsOf('custom-character').every((v) => v?.join() === 'female')).toBe(true);
    expect(variantsOf('fixed-protagonist')).toHaveLength(17);
    expect(variantsOf('fixed-protagonist').every((v) => v?.join() === 'male-lead')).toBe(true);
    expect(sheetProfile.variantWeights).toEqual({
      'custom-character': { female: 15, male: 0 },
      'fixed-protagonist': { 'female-lead': 0, 'male-lead': -10 },
    });
  });

  it('gives a rated game the played shelf, even where the candidate list said skipped', () => {
    expect(shelf('clair-obscur-expedition-33')).toBe('played');
  });

  it('holds the proposed late and bugs levels as manual and unconfirmed, none for unreleased games', () => {
    const proposed = sheetCatalog.values.filter(
      (v) => v.factorId === 'falls-off-late' || v.factorId === 'bugs-jank',
    );
    expect(proposed.length).toBeGreaterThan(0);
    expect(proposed.every((v) => v.source === 'manual' && v.confidence <= 0.8)).toBe(true);
    const unreleased = new Set(
      sheetCatalog.games.filter((g) => g.status === 'coming').map((g) => g.id),
    );
    expect(proposed.some((v) => unreleased.has(v.gameId))).toBe(false);
  });
});
