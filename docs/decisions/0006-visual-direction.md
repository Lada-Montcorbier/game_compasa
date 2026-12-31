<!-- Why this file exists: rule 8 — the visual direction is a trade-off between two explored looks, recorded with its constraints. -->

# 0006 · Visual direction: Verdant

Decided 2026-12-31. Mockups: [visual directions canvas](https://claude.ai/artifact/Tb2YsrMCZ9biEWdBBy6G3V).

**Options.**

| Option          | Look                                                                                              | Trade-off                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| A · Grimoire    | Warm ink-black, crimson and violet, Fraunces serif headings, a compass-needle match gauge         | Editorial and distinctive; slower to scan                                                    |
| **B · Verdant** | Green-black, emerald accent, Bricolage Grotesque headings, Hanken Grotesk text, big tight numbers | A sleek tool: fastest to scan; filters in one bar; a "why it fits you" panel beside the list |

**Decision.** Verdant.

**Constraints written into the tokens.**

- No gradients, glass, glows, drop shadows or emoji; hairline dividers instead of shadowed cards; one accent used sparingly.
- Every text colour reaches 4.5:1 on every surface, and control borders 3:1, checked by `packages/ui/src/tokens.test.ts`. The original mockup's control borders were 1.6:1, so a stronger `--color-control-border` was added.
- Fonts are self-hosted (SIL Open Font Licence) so the content security policy needs no outside origin (rule 27); tracked in `docs/QUALITY.md` until the first screen ships them.
