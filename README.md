# VEYRA ORBITAL

Launch website for a fictional company that sells week-long stays on a private space station. The site is meant to feel premium, calm and cinematic.

## Requirements

- Node.js 24 (see `.node-version`)
- pnpm, in the version pinned by `packageManager` in `package.json`; Corepack installs it with `corepack enable`

## Run

```sh
pnpm install
pnpm dev
```

The development server listens on <http://localhost:3000>.

## Scripts

| Script              | Purpose                                                       |
| ------------------- | ------------------------------------------------------------- |
| `pnpm dev`          | Development server                                            |
| `pnpm build`        | Production build                                              |
| `pnpm start`        | Serve the production build                                    |
| `pnpm lint`         | ESLint, failing on warnings                                   |
| `pnpm format`       | Write Prettier formatting                                     |
| `pnpm format:check` | Check Prettier formatting                                     |
| `pnpm typecheck`    | Generate Next.js route types, then run `tsc` without emitting |
| `pnpm test`         | Run Vitest once                                               |
| `pnpm check`        | `format:check`, `lint`, `typecheck` and `test` in order       |

Continuous integration runs the same checks and the production build on every push to `main` and every pull request.

## Documents

- [CLAUDE.md](CLAUDE.md): working rules and code conventions
- [docs/plan.md](docs/plan.md): brief, scope and task list
- [AI_NOTES.md](AI_NOTES.md): how Claude was used and where it went wrong
