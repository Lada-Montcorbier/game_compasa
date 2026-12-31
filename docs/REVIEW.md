<!-- Why this file exists: the checklist every PR and hand-over is ticked against, built from the rules in CLAUDE.md so review doesn't depend on memory. -->

# Review checklist

Tick each item in the PR, or write why it doesn't apply.

## Process

- [ ] Design note approved before code (rule 1); screens had mockups with real apps compared (rule 2)
- [ ] One feature or fix; own branch; PR against main; no force-push (rule 3)
- [ ] PR opens with "How to review this" and says which PRs it waits for (rule 4)
- [ ] Commits are the owner's: imperative, no AI attribution or co-authors (rule 5)
- [ ] Everything asked for is in `docs/ROADMAP.md`; tied items named (rule 7)
- [ ] `docs/QUALITY.md` updated; big decisions have a page in `docs/decisions/` (rule 8)
- [ ] A `docs/learn/` page for this release (rule 9)

## Code

- [ ] Every file opens with why it exists; comments say why, not what; no dead or commented-out code, no console.log (rule 10)
- [ ] No patches bolted on, no duplicated logic, no speculative abstractions (rule 11)
- [ ] Rules, limits, options and input shapes come from the one shared module (rule 12)
- [ ] Shared UI components used; helpers extracted on second use (rule 13)
- [ ] Strict TypeScript, no `any`, `===` only (rule 14)
- [ ] Files under about 300 lines; one component, one job (rule 15)
- [ ] Lint and format pass; any disabled rule has its reason (rule 16)

## UI

- [ ] Only token values and existing classes; no inline styles (rules 17, 18)
- [ ] Every block answers a question; most useful first; within three clicks (rule 19)
- [ ] Every visible string from the dictionaries (rule 20)
- [ ] Motion only transform and opacity, stops with reduce motion (rule 21)
- [ ] Removing or ending things asks again; irreversible things need typed confirmation (rule 22)
- [ ] Contrast, labels, keyboard, 200% text, 320 px, 16 px fields, 44 px targets (rule 23)
- [ ] JavaScript size budget and phone Lighthouse 90 (rule 24)

## Security and data

- [ ] Every route checks session and permission; permissions test updated (rule 25, once accounts exist)
- [ ] Inputs validated with zod at the edge; https links only; no raw HTML (rule 26)
- [ ] Content security policy strict; no new outside origin without a decision (rule 27)
- [ ] Rate limits on anything public or repeatable (rule 29)
- [ ] Secrets only in the host's secret store, each with a replacement plan (rule 31)
- [ ] No personal data in logs or error reports (rule 32)
- [ ] Personal data minimal, with a retention limit, downloadable and deletable (rule 33)
- [ ] Workflows: no workflow-level permissions, pinned actions, no `${{ }}` in `run:`, checkout without token (rule 34)
- [ ] New dependencies have a reason, a permissive licence and an exact version; no audit failures (rule 35)
- [ ] Migrations only add (rule 36); release can roll back (rule 37); times in UTC (rule 39)

## Tests

- [ ] Rules tested for what they allow and refuse, and their limits; bug fixes come with a failing test (rule 41)
- [ ] Coverage floors kept or raised (rule 43)
- [ ] Everything run locally before pushing (rule 44)
