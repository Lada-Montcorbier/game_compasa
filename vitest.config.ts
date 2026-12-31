// Why this file exists: one test runner for the whole workspace, so `pnpm test` at the root
// runs every package's tests the same way locally and in CI.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['{apps,packages,services}/*/src/**/*.test.ts'],
  },
});
