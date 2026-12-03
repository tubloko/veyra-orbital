# VEYRA ORBITAL

Launch website for a fictional company that sells week-long stays on a private space station. The site is meant to feel premium, calm and cinematic.

**Live:** <https://veyra-orbital-kappa.vercel.app>

**Walkthrough video:** <https://youtu.be/_XPBlIPLyEw>

The idea is one line of light: the station circles the Earth sixteen times a day, so a week holds 112 sunrises. The only image on the site is the edge of the Earth at sunrise, drawn by a shader, and time is counted in sunrises. The approved design is in [docs/design/direction.md](docs/design/direction.md), with the prototype it came from in `docs/design/prototype/`.

## What is on the site

- **Hero**: the sunrise over the limb, rendered live in WebGL, with the text never waiting for it
- **Journey**: a pinned, scroll-scrubbed climb from launch to orbit, and the return at the end of the page
- **Interactive station**: a procedural 3D model you can turn by drag, touch or keyboard; choosing a cabin shows its window and leads into the reservation
- **Station rows, mission tiers, FAQ and footer**
- **Reservation flow** at `/reserve`: departure, cabin, guest details and confirmation, stored through our own API in PostgreSQL

Every moment has a reduced-motion equivalent, works without WebGL, and is usable by keyboard. The home page never holds more than one live WebGL context.

## Stack

| Concern             | Choice                                                                 | Why                                                                                               |
| ------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Application and API | Next.js 16 on the Node.js runtime, React 19, TypeScript in strict mode | One deployable for pages and API, server rendering for the first paint                            |
| Styling             | Tailwind CSS 4 with one theme                                          | Every colour, size, easing and duration is a token; Tailwind's defaults are removed               |
| Horizon             | Plain WebGL and one fragment shader                                    | Starts before any 3D library, costs about 1 ms a frame on a laptop GPU                            |
| Station             | Three.js with React Three Fiber                                        | Loaded only when the section is near and the hero sunrise has finished                            |
| Forms               | React Hook Form with Zod                                               | The same schema validates in the browser and on the server                                        |
| Database            | PostgreSQL 18 on Neon, Drizzle ORM, `pg`                               | A cabin is taken with one conditional update inside a transaction with time limits                |
| Tests               | Vitest with PGlite, Playwright                                         | Database logic is tested against real PostgreSQL in memory; one browser test covers the main path |
| Delivery            | GitHub Actions, Vercel (`cle1`, next to the database in `us-east-2`)   | Every push to `main` is checked and deployed                                                      |

## Architecture

```text
src/
  app/            routes: home, /reserve, /api/missions, /api/reservations
  sections/       page sections: hero, journey, station rows, missions, faq, footer
  station/        the interactive 3D station
  horizon/        shader, live canvas and shared stills used by every horizon on the site
  reservation/    the reservation flow in the browser
  reservations/   validation schema (shared) and storing a reservation (server)
  missions/       reading missions and availability
  db/             schema, connection pool, environment, test database
  components/     shared interface components
  theme/          design tokens, fonts, scene colours and motion constants
  config/         copy and domain data: cabins, missions, tiers, FAQ
```

The browser and the server share one Zod schema for a reservation. The server stores it in one transaction: insert unless the submission already exists, then take a unit with `available_units > 0`, or roll back. Lock and transaction time limits are enforced by PostgreSQL itself, so a stuck request can never leave a reservation without a unit.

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

## API

Every response is sent with `Cache-Control: no-store`. Errors have the shape `{ "error": { "code", "message" } }`; the messages are safe to show to a visitor.

### `GET /api/missions`

Returns the missions ordered by departure, each with the units left per cabin: `{ "missions": [{ "id", "departsOn", "returnsOn", "cabins": [{ "id", "availableUnits" }] }] }`. A failure returns status 500 with code `internal_error`.

### `POST /api/reservations`

Takes one cabin unit on a mission and stores the reservation. The body is JSON:

| Field          | Rule                                                                                   |
| -------------- | -------------------------------------------------------------------------------------- |
| `submissionId` | UUID created once per reservation attempt and reused on every retry                    |
| `missionId`    | Id of an existing mission                                                              |
| `cabinId`      | `solo`, `pair` or `suite`                                                              |
| `guestCount`   | Whole number from 1 to the maximum occupancy of the cabin                              |
| `fullName`     | 2 to 100 characters after trimming                                                     |
| `email`        | Valid address of at most 254 characters                                                |
| `phone`        | Optional; digits, spaces, parentheses, hyphens and a leading plus, with 7 to 15 digits |
| `notes`        | Optional; at most 500 characters after trimming                                        |

Empty optional fields count as absent. Sending the same `submissionId` with the same details again is safe: it returns the stored reservation and takes no second unit.

| Status | Code                  | Meaning                                                                            |
| ------ | --------------------- | ---------------------------------------------------------------------------------- |
| 201    |                       | Stored: `{ "reservation": { "reference", "missionId", "cabinId", "guestCount" } }` |
| 200    |                       | The same submission was stored before; same body                                   |
| 400    | `invalid_request`     | The body is not a JSON object                                                      |
| 400    | `validation_error`    | A field breaks a rule; `fields` maps each field to its first message               |
| 409    | `cabin_unavailable`   | No unit is left                                                                    |
| 409    | `submission_conflict` | The same submission was stored with different details                              |
| 500    | `internal_error`      | Anything unexpected                                                                |

```sh
curl -i http://localhost:3000/api/reservations \
  -H 'Content-Type: application/json' \
  -d '{"submissionId":"3f1c2b0e-8a54-4c5e-9d0a-6b7a1e2f4c11","missionId":"vo-02","cabinId":"pair","guestCount":2,"fullName":"Ada Lovelace","email":"ada@example.com"}'
```

Responses and server logs never contain guest details. Database errors are logged by their code, constraint, table and query text without parameters.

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
| `pnpm test:e2e`     | Migrate, seed, build and start, then run the browser test     |

Continuous integration runs the same checks and the production build on every push to `main` and every pull request, and the browser test in a separate job against a PostgreSQL service.

## End-to-end test

`e2e/reserve-cabin.spec.ts` opens the home page, follows "Reserve a week", chooses a departure and a cabin, fills the details and checks that a reference is shown. Run it against a throwaway database:

```sh
docker run -d --name veyra-e2e -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=veyra -p 55432:5432 postgres:18
DATABASE_URL=postgres://postgres:postgres@localhost:55432/veyra \
DATABASE_URL_UNPOOLED=postgres://postgres:postgres@localhost:55432/veyra \
pnpm test:e2e
```

## Deployment

The project is deployed on Vercel from the GitHub repository; every push to `main` goes to production. Functions run in `cle1` (see `vercel.json`), next to the Neon database in `us-east-2`. `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are stored in Vercel as secrets for the production environment. Migrations are applied with `pnpm db:migrate` before code that needs them is deployed.

## Known limitations

- There is no way to edit, cancel or list reservations, and no emails are sent.
- Seeded availability is small on purpose, so sold-out states are visible; the seed never restores units that have been used.
- GPUs without high-precision fragment shaders, mostly older phones, show the static horizon instead of the live one.
- Performance was measured on a laptop with throttling, not on a range of real phones.
- The legal links in the footer are placeholders.

## Documents

- [CLAUDE.md](CLAUDE.md): working rules and code conventions
- [docs/plan.md](docs/plan.md): brief, scope and task list
- [AI_NOTES.md](AI_NOTES.md): how Claude was used and where it went wrong
