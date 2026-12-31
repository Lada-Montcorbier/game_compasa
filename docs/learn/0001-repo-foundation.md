<!-- Why this file exists: rule 9 — a short log of what this release built and why, so the owner can review it and learn from it. -->

# 0001 · Repo foundation

## What was built and why this way

- **A pnpm workspace** (`apps/`, `packages/`, `services/`). The app, the engine and the catalog service will share one module of rules (rule 12); a workspace lets them import it directly instead of publishing it.
- **One shared toolchain at the root:** Prettier for format, ESLint with typescript-eslint's strict type-checked rules, Stylelint for CSS, TypeScript in strict mode with `noUncheckedIndexedAccess`, and Vitest for tests. `pnpm check` runs all of it, exactly as CI does.
- **Verdant design tokens** in `packages/ui/src/tokens.css`, the only file allowed raw colours and sizes. Stylelint refuses hex colours and raw sizes anywhere else, so rule 17 is enforced by the build, not by review.
- **A contrast test** that reads the token file and checks every text colour against every surface (4.5:1) and control borders against backgrounds (3:1). It found that the mockup's control borders were only 1.6:1, so a stronger border token was added before any screen exists.
- **CI** on one Linux runner: format, lint, typecheck, tests and a high-severity audit of shipped dependencies. No workflow-level permissions, actions pinned to full commits, checkout without a stored token (rule 34). A newer push cancels an older run to save minutes.
- **Monthly grouped updates** for npm packages and actions (rule 35).

## Alternatives that lost

- **npm or Yarn workspaces** instead of pnpm: pnpm installs faster, uses less disk through a shared store, and refuses undeclared dependencies, which keeps packages honest.
- **Tokens in TypeScript** generating CSS: one more build step for no gain now. The CSS file is the single source; the test reads it directly.
- **Biome** (one tool for format and lint) instead of Prettier + ESLint: fewer dependencies, but it has no equivalent of typescript-eslint's type-aware rules, which catch the bugs rule 14 is about.
- **TypeScript 7**: newer, but typescript-eslint doesn't support it yet; 6.0 is pinned until it does.

## Concepts it relies on

- pnpm workspaces: https://pnpm.io/workspaces
- typescript-eslint typed linting: https://typescript-eslint.io/getting-started/typed-linting
- TypeScript `noUncheckedIndexedAccess`: https://www.typescriptlang.org/tsconfig/#noUncheckedIndexedAccess
- CSS custom properties: https://developer.mozilla.org/docs/Web/CSS/Using_CSS_custom_properties
- WCAG contrast (text 1.4.3, non-text 1.4.11): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum and https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast
- Security hardening for GitHub Actions (pinning, permissions): https://docs.github.com/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions

## Files to read, in order

1. `CLAUDE.md` — the rules and how they apply here
2. `packages/ui/src/tokens.css` — the whole Verdant look in one file
3. `packages/ui/src/tokens.test.ts` — how contrast is checked
4. `stylelint.config.js` — how raw values are refused outside the tokens
5. `.github/workflows/ci.yml` — what runs on every PR
6. `docs/decisions/` — the six decisions, one page each

## Check your understanding

1. If someone writes `color: #ffffff` in a new component's CSS file, which step fails, and why is that file treated differently from `tokens.css`?
2. Why does the contrast test include a case that is expected to fail?
3. Why does CI set `persist-credentials: false` on checkout, and what could go wrong without it?
