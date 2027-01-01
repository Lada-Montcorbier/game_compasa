// Why this file exists: one test runner for the whole workspace, so `pnpm test` at the root
// runs every package's tests the same way locally and in CI, with coverage floors per package
// that only go up (rule 43).
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['{apps,packages,services}/*/src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['{apps,packages,services}/*/src/**/*.ts'],
      exclude: ['**/*.test.ts'],
      reporter: ['text-summary'],
      // Floors sit just under what the tests reach today. Raising one is welcome; lowering one
      // needs a written reason in the PR. Branches run lower than lines because
      // noUncheckedIndexedAccess adds `?? 0` fallbacks that valid data never reaches.
      thresholds: {
        'packages/model/src/**': { statements: 96, branches: 90, functions: 100, lines: 96 },
        'packages/engine/src/**': { statements: 98, branches: 75, functions: 100, lines: 99 },
      },
    },
  },
});
