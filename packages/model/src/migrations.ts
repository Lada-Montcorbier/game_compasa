// Why this file exists: profiles live on players' devices for years and are exported as files.
// Loading one must upgrade older versions step by step and refuse versions this app doesn't know,
// rather than guess at them and silently lose a player's data (rule 36).
import { z } from 'zod';
import { currentProfileVersion, profileSchema, type Profile } from './profile.ts';

/**
 * Upgrade steps, keyed by the version they upgrade from: step N turns a version-N document into
 * version N + 1. Steps only add (rule 36). Empty while version 1 is the only version.
 */
const upgradeSteps: Readonly<
  Partial<Record<number, (document: Record<string, unknown>) => Record<string, unknown>>>
> = {};

export type ProfileLoadResult =
  | { readonly ok: true; readonly profile: Profile }
  | { readonly ok: false; readonly reason: 'newer-version'; readonly version: number }
  | {
      readonly ok: false;
      readonly reason: 'invalid';
      readonly issues: readonly z.core.$ZodIssue[];
    };

const versionedDocumentSchema = z.looseObject({ schemaVersion: z.number().int().positive() });

export function loadProfile(input: unknown): ProfileLoadResult {
  const versioned = versionedDocumentSchema.safeParse(input);
  if (!versioned.success) return { ok: false, reason: 'invalid', issues: versioned.error.issues };

  const { schemaVersion } = versioned.data;
  if (schemaVersion > currentProfileVersion) {
    return { ok: false, reason: 'newer-version', version: schemaVersion };
  }

  let document: Record<string, unknown> = versioned.data;
  for (let version = schemaVersion; version < currentProfileVersion; version += 1) {
    const step = upgradeSteps[version];
    if (step === undefined) {
      throw new Error(
        `No upgrade step from profile version ${String(version)}; add one in migrations.ts`,
      );
    }
    document = { ...step(document), schemaVersion: version + 1 };
  }

  const parsed = profileSchema.safeParse(document);
  return parsed.success
    ? { ok: true, profile: parsed.data }
    : { ok: false, reason: 'invalid', issues: parsed.error.issues };
}
