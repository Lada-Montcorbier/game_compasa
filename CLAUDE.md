<!-- Why this file exists: it is the working agreement every contributor (human or AI) reads before touching the repo. The rules below are the owner's and are copied verbatim; the project notes after them say how they apply here. -->

# Rules (read before starting any work and again before every PR)

## How we work

1. Ask before starting. Anything non-trivial gets a design note first: the problem, 2–3 options,
   your recommendation, what gets tested, what it costs, and "What I'd cut or postpone, and why".
   No code until I approve it.
2. Screens get mockups first: how the screen looks now (if it exists) and two or three versions,
   rethinking the layout as a whole. Name the real, working apps you compared it with and what
   you took from each.
3. One feature or fix per release: its own branch, its own PR against main. Never push to main,
   never force-push, never rewrite history. CI green before I merge.
4. Every PR description opens with "How to review this": the 3–5 files that matter most, in
   reading order, and what to check in each, plus which PRs it waits for.
5. Commits are mine: no AI attribution and no co-author lines. Short messages in the imperative.
6. Honest review, not agreement. Evaluate every request on its merits, mine included. Say plainly
   when something is over-engineered, risky, costly, unrealistic in time or not worth it, before
   doing anything, with the better option and the trade-off in a line or two. Never claim
   something works without running it.
7. Everything I ask for goes into docs/ROADMAP.md. When starting an item, point out which other
   roadmap items it's tied to.
8. docs/QUALITY.md lists every known gap with its plan; never leave a gap unwritten. Big
   decisions (a service, the data model, a trade-off) get one page in docs/decisions/.
9. Every release adds a short log in docs/learn/: what was built and why this way, the
   alternatives that lost, the concepts it relies on with links to official docs, which files to
   read in what order, and two or three questions to check I understood (no answers).

## Code

10. Clear over clever: code reads as if designed that way from the start. Every file opens with
    a comment saying why it exists; comments explain why, never what the next line does. No dead
    code, no commented-out code, no console.log.
11. Rethink, don't patch: when a change alters the shape of the code, rewrite that part as a
    whole. No special cases bolted on, no duplicated logic, no leftovers, no speculative
    abstractions.
12. One rule, one place: business rules, limits, options and input shapes live in one shared
    module, imported by the server, the UI and the tests. Never retyped. Data the owners may want
    to change lives in the database or settings, never hard-coded.
13. Shared UI building blocks from day one; any other helper is extracted on its second real use.
14. TypeScript strict, no `any`, noUncheckedIndexedAccess on; strict equality only (===).
15. Files stay under about 300 lines; bigger, split into components, hooks or rule modules.
    One component, one job; a page composes parts, a part never reaches into another's state.
16. Lint and format enforced in CI. A lint rule is switched off only in the config, with the
    reason; a one-off exception is a disable comment saying why.

## UI: one system, the same everywhere

17. One CSS system: tokens (colours, spacing, radii, fonts, shadows, motion speeds) in one file;
    base styles; one file per component family with variants as modifier classes. Screens only
    combine existing classes. No inline styles, no raw colours or sizes outside the tokens,
    enforced by a linter.
18. Every repeated piece of UI is one shared component, reused everywhere (a status is always
    the same badge, a filter the same chip, a list row the same row). A new look is a new variant
    in the component family, never a one-off on a screen.
19. Every block on a screen answers a question the person has; if it answers none, it goes. The
    most useful thing comes first. Anything is at most three clicks away. Labels are short.
20. Every visible string comes from the dictionaries, with the same keys in every language
    (TypeScript checks it). One word for each thing, the same in menus, buttons, e-mails and
    notifications.
21. Motion says what happened, never decorates: few speeds, only transform and opacity, and
    "reduce motion" stops all of it.
22. Anything that removes, cancels or ends something asks once more; anything that can't be
    undone, or affects other people, asks for a typed confirmation. Never the browser's confirm().
23. Accessible: contrast at least 4.5:1, every input and icon button labelled, everything works
    by keyboard and at 200 % text. Fits every phone from 320 px without sideways scrolling, no
    field text under 16 px, tap targets at least 44 × 44 px. Checked in the smoke test.
24. Fast on a phone: first screen under 3 s on slow 4G, a JavaScript size budget checked in the
    build, code split so nobody downloads screens they can't open. Lighthouse on a phone profile
    at least 90.

## Security: the server decides

25. Every route and action checks the session and the permission itself, never trusting the UI
    or a hidden button. Every route has a line in the permissions test with the roles it refuses.
26. Every input validated at the edge with zod. Links https:// only, checked on the server.
    No raw HTML from anyone (no dangerouslySetInnerHTML). Uploads: type and size checked on the
    server, no SVG, photo location data removed.
27. A strict content security policy: no inline scripts or styles, no outside origins unless
    decided and written down. Security headers graded A+.
28. Sign-in: passwords checked against known leaks; sessions end when the password or sign-in
    method changes; risky actions (changing e-mail, roles, exports, deleting data) ask again.
    Staff or admin accounts get shorter sessions and an e-mail on every sign-in from a new device.
29. Anything reachable without signing in, and anything a script could repeat, is rate-limited
    per person and per address, and reveals nothing guessable (no "this e-mail exists").
30. Codes and links people use (invites, resets) are long, random, single-use, expire, are
    stored hashed, and carry their secret after # in the URL, never in the query.
31. Secrets: one secret, one job, each with a written replacement plan. They live only in the
    host's secret store, never in the repo, in client code or in chat.
32. No personal data in logs, error reports or analytics: role and id only. Error tracking in
    the EU, no session replay.
33. Personal data: only what the app needs; every kind has a written retention limit, deleted or
    anonymised automatically after it; people can download their data and have it deleted. Any
    new outside service that sees personal data is recorded before it's switched on.
34. CI and workflows: no permissions at the workflow level, each job only what it uses; every
    action pinned to a full commit with its version as a comment; no ${{ }} inside run:, values
    through env and quoted; checkouts keep no token; deploys only after a green push to main;
    production secrets in a protected environment.
35. Dependencies: few, each with a reason, a permissive licence (MIT, ISC, BSD, Apache-2.0) and
    an exact version; two packages for one job is a bug. CI fails on a known high-severity
    vulnerability in anything that ships. Updates monthly, grouped.

## Data, speed and running it

36. Database migrations only add (tables, columns with defaults, indexes). Removing or renaming
    comes a release after no code uses it. Checked in CI. An applied migration never changes.
37. Preview builds never touch the production database. Every release can be rolled back by
    deploying the previous build.
38. Nobody waits: the answer comes as soon as the change is saved; e-mails, pushes and other
    services happen after it, never inside a request. Queries indexed, lists paginated.
39. Times stored in UTC, shown in the user's time zone; anything counting days or weeks is tested
    across the daylight-saving changes.
40. Before real users: uptime checks, error tracking, a backup restore actually rehearsed and
    timed, a one-page runbook for "it's down", and two-factor on every service account with a
    second person who can get in.

## Tests where the risk is

41. Every rule and command tested for what it allows, what it refuses and to whom, and its
    limits. Every bug fix comes with the test that fails without it.
42. Sign-in, links, rate limits and anything with money tested at the API level against a real
    database, with the clock moved, never slept.
43. Coverage floors per part that only go up; lowering one needs a written reason in the PR.
44. CI runs format, lint, typecheck, tests, build, the permissions test and the smoke test.
    Keep CI minutes lean: run everything locally first, push fixes together, not one at a time.

## Every hand-over ends with

1. What changed, in a few lines.
2. The review checklist (docs/REVIEW.md, built from these rules), ticked, or why an item isn't.
3. Which QUALITY.md items changed status.
4. Which docs/learn page to read for this release.
5. Pending items.
6. Every open PR, numbered in the order to merge them, each with its link.

## How these rules apply to Game compass

- **What it is:** a free, open-source app that predicts how much a player will like a game. It ships as a Tauri desktop app for PC and as an installable web app for phones, built from one React codebase.
- **No accounts yet.** Rules 25 and 28–30 (sessions, sign-in, invite and reset links) apply once accounts arrive (roadmap phase 5). Until then the only server is the read-only catalog service, which still follows rules 26, 27, 29, 31, 32 and 34.
- **Phone rules apply as written** (rules 23 and 24), because the same UI runs as a web app on phones.
- **Personal data stays on the player's device.** A player's ratings, weights and Steam ID live in local storage on their own device; the catalog service never receives them (rule 33).
- **Design:** the chosen visual direction is "Verdant"; its values live only in `packages/ui/src/tokens.css` (rule 17). See `docs/decisions/0006-visual-direction.md`.
- **Where things are written down:** `docs/ROADMAP.md`, `docs/QUALITY.md`, `docs/REVIEW.md`, `docs/decisions/`, `docs/learn/`.
