// Why this file exists: the sheet's games and the owner's profile, parsed through the model's
// schemas when loaded, so the engine and the accuracy check only ever see data that passed them.
// The JSON files were converted once from the sheet; titles, levels, ratings, shelf and weights
// only, with every free-text note left out.
import { catalogSchema, profileSchema, type Catalog, type Profile } from '@game-compass/model';
import catalogJson from './catalog.json' with { type: 'json' };
import profileJson from './profile.json' with { type: 'json' };

export const sheetCatalog: Catalog = catalogSchema.parse(catalogJson);
export const sheetProfile: Profile = profileSchema.parse(profileJson);
export { sheetExpected, sheetFactorIds } from './expected.ts';
