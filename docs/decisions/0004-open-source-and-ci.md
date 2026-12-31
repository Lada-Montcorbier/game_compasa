<!-- Why this file exists: rule 8 — licence, repo visibility and where builds run affect cost, terms and security. -->

# 0004 · Free, open source, and builds in CI

Decided 2026-12-31.

**Context.** The owner was running low on GitHub Actions minutes, and selling software would need a trade licence and confirmed IGDB commercial terms.

**Decision.**

- Free and open source under the MIT licence, in a public repository.
- Pull requests run format, lint, typecheck, tests and a vulnerability audit on one Linux runner.
- Release installers are built in CI, only when a release is tagged, never on the owner's PC.

**Why.** GitHub Actions is free for public repositories, which removes the minutes problem. Building releases in CI is reproducible and auditable (rule 34), where builds on a personal PC depend on that machine's setup.

**Lost.** A paid version (needs a trade licence and IGDB commercial terms); local release builds (several GB of toolchains on the owner's PC, no record of what was built from which commit).

**Consequences.** Secrets never enter the repo (rule 31). Code signing for the Windows installer is priced before the first public release.
