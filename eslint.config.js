// Why this file exists: one lint setup for every TypeScript file in the workspace, so the
// rules about strict types, strict equality and no stray logging are enforced in CI, not by memory.
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/dist/**', '**/coverage/**', '**/target/**'] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      globals: { ...globals.node },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      eqeqeq: ['error', 'always'],
      'no-console': 'error',
    },
  },
  {
    // Plain JavaScript config files have no type information, so the type-aware rules can't run on them.
    files: ['**/*.js'],
    ...tseslint.configs.disableTypeChecked,
  },
);
