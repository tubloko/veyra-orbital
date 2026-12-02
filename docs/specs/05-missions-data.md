# 05. Missions data and endpoint

## Goal

Real missions with real availability, stored in PostgreSQL and served by our own API. The reservation flow reads them in its first two steps.

## In scope

- Drizzle schema, generated migration and database connection
- Cabin and mission configuration, and a seed script
- `GET /api/missions`
- `.env.example`, README instructions and tests

## Out of scope

- Reservations table and endpoint (06)
- Interface and display copy for cabins, such as names and descriptions (09, 10)
- Applying migrations to the hosted database; the lead session does that after review

## Design

**Domain.**

- A mission lasts seven nights and departs on a Friday.
- There are three cabin types, identified by whom they suit, so the identifiers survive any change of display name: `solo` for one guest, `pair` for two, `suite` for two with more space.
- A reservation will take one cabin unit. Availability is the number of units left for a cabin type on a mission.

**Configuration.** `src/config/cabins.ts` holds the identifiers and maximum occupancy, and exports the `CabinId` type derived from them. `src/config/missions.ts` holds the departures and the initial units:

| Identifier | Departs    | Returns    | `solo` | `pair` | `suite` |
| ---------- | ---------- | ---------- | ------ | ------ | ------- |
| `vo-01`    | 2031-03-21 | 2031-03-28 | 0      | 1      | 0       |
| `vo-02`    | 2031-05-09 | 2031-05-16 | 1      | 1      | 1       |
| `vo-03`    | 2031-06-20 | 2031-06-27 | 2      | 0      | 1       |
| `vo-04`    | 2031-08-15 | 2031-08-22 | 2      | 1      | 1       |
| `vo-05`    | 2031-09-26 | 2031-10-03 | 2      | 1      | 1       |
| `vo-06`    | 2031-11-14 | 2031-11-21 | 2      | 1      | 1       |

Zeroes are intentional: the interface needs sold-out cabins to show.

**Schema.**

- `missions`: `id` text primary key, `departs_on` date, `returns_on` date, and a check that the return is after the departure
- `mission_cabins`: `mission_id` referencing `missions`, `cabin_id` text, `available_units` integer with a check that it is not negative, and a composite primary key on the first two columns

Availability is a counter rather than a calculation so that 06 can take a unit with one atomic conditional update. Dates are calendar dates, handled as `YYYY-MM-DD` strings and never converted through a time zone.

**Connection.** `drizzle-orm` with `pg`. The pool is created on first use, so `pnpm build` and continuous integration need no database. A missing `DATABASE_URL` fails with a clear message. Environment variables are read and validated with Zod in one module.

**Scripts.** `db:generate`, `db:migrate` and `db:seed`. They read `.env.local` when it exists and let variables already set in the environment win. Migrations use `DATABASE_URL_UNPOOLED`, falling back to `DATABASE_URL`. The seed can run repeatedly: it adds missing rows and never resets the availability of existing ones.

**Endpoint.** `GET /api/missions` runs on the Node.js runtime, is never cached, and returns missions ordered by departure. Cabins follow the order in the configuration.

```json
{
  "missions": [
    {
      "id": "vo-01",
      "departsOn": "2031-03-21",
      "returnsOn": "2031-03-28",
      "cabins": [{ "id": "solo", "availableUnits": 0 }]
    }
  ]
}
```

A failure returns status 500 with `{ "error": { "code": "internal_error", "message": "..." } }`. The message is safe to show to a visitor, and the original error is logged on the server only. `no-console` stays on; the one place that logs server errors may disable it with a reason.

The route handler stays thin. The query is a separate function that receives the database, so tests can pass their own.

**Tests.** Use PGlite with the real generated migrations, so tests need no server and run in continuous integration. Write these first:

- missions are ordered by departure and contain every cabin in configuration order, including sold-out ones
- running the seed twice does not restore availability that has been used
- dates come back exactly as configured
- the endpoint returns the documented error body when the query fails, without leaking the original message

## Acceptance criteria

- [ ] With a fresh PostgreSQL, `pnpm db:migrate`, `pnpm db:seed` and `pnpm dev` serve the documented response
- [ ] Running the seed again changes nothing
- [ ] The database rejects negative availability and a return before departure
- [ ] With the database unreachable, the endpoint returns the documented 500 response
- [ ] `pnpm check` and `pnpm build` pass from a clean checkout without any environment variables
- [ ] `.env.example` documents both variables without real values, and the README explains local setup

## Verification

Use a temporary local PostgreSQL 18 container in Docker, passing its address through environment variables. Do not connect to the database in `.env.local`. Remove the container afterwards.

## Commits

1. `feat(database): add missions schema and migration`
2. `feat(missions): seed missions and cabin availability`
3. `feat(missions): serve missions with availability`
4. `docs: explain local database setup`

Tests are committed together with the behaviour they cover.
