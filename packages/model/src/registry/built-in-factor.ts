// Why this file exists: the written shape of a built-in factor, with plain-string ids. The two
// lists share it; parsing in registry.ts brands and checks every record.
import type { z } from 'zod';
import type { factorSchema } from '../factor.ts';

export type BuiltInFactor = z.input<typeof factorSchema>;
