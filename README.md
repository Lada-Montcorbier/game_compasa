# Game compass

Predicts how much you will like a game, old or new, and explains why. Free and open source under the MIT licence.

## Status

Early development. The plan, phases and decisions are in [`docs/ROADMAP.md`](docs/ROADMAP.md) and [`docs/decisions/`](docs/decisions/).

## Working on it

Requires Node 22.12 or newer and pnpm (the version is pinned in `package.json`).

```sh
pnpm install
pnpm check      # format, lint, typecheck and tests, exactly as CI runs them
pnpm accuracy   # compare engine settings on the sheet, leave-one-out
```

Read [`CLAUDE.md`](CLAUDE.md) before contributing: it holds the rules every change follows.
