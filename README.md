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

## Database

Missions and cabin availability live in PostgreSQL, accessed through Drizzle ORM. The two connection strings are documented in `.env.example`:

- `DATABASE_URL` is used by the application and the seed script.
- `DATABASE_URL_UNPOOLED` is used by migrations and falls back to `DATABASE_URL` when it is not set.

To set up a local database:

1. Start PostgreSQL, for example `docker run -d --name veyra-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=veyra -p 5432:5432 postgres:18`.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL=postgres://postgres:postgres@localhost:5432/veyra`.
3. Run `pnpm db:migrate`, then `pnpm db:seed`.
4. Run `pnpm dev` and open <http://localhost:3000/api/missions>.

The database scripts read `.env.local` when it exists, and variables already set in the environment take precedence. When you override the database from the shell, set both `DATABASE_URL` and `DATABASE_URL_UNPOOLED`, because otherwise a migration can use `DATABASE_URL_UNPOOLED` from `.env.local`. The seed adds missing rows and can run again without resetting availability that has been used. Cabin identifiers and the missions with their initial units are defined in `src/config`. After changing `src/db/schema.ts`, run `pnpm db:generate` and commit the new migration in `drizzle/`.

Tests run against PGlite with the generated migrations, so they need no database server.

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
| `pnpm db:generate`  | Generate a migration from the schema                          |
| `pnpm db:migrate`   | Apply migrations to the database                              |
| `pnpm db:seed`      | Add missing missions and cabin availability                   |

Continuous integration runs the same checks and the production build on every push to `main` and every pull request.

## Documents

- [CLAUDE.md](CLAUDE.md): working rules and code conventions
- [docs/plan.md](docs/plan.md): brief, scope and task list
- [AI_NOTES.md](AI_NOTES.md): how Claude was used and where it went wrong
