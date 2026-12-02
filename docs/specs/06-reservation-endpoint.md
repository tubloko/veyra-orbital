# 06. Reservation endpoint

## Goal

A visitor's reservation is validated, takes a cabin and is stored exactly once, even when two visitors want the last cabin or one visitor submits twice.

## In scope

- Validation schema shared by the form and the endpoint
- Reservations table and migration
- `POST /api/reservations` and its tests
- A short API section in the README

## Out of scope

- The form and its states (10)
- Emails, payments, editing or cancelling a reservation, and any way to list reservations
- Rate limiting, which is configured at the hosting level in the deployment task
- Applying the migration to the hosted database; the lead session does that after review

## Design

**Request.**

| Field          | Rule                                                                                   |
| -------------- | -------------------------------------------------------------------------------------- |
| `submissionId` | UUID created by the form once per reservation attempt and reused on every retry        |
| `missionId`    | Required; must exist                                                                   |
| `cabinId`      | One of the configured cabins                                                           |
| `guestCount`   | Whole number from 1 to the maximum occupancy of the chosen cabin                       |
| `fullName`     | 2 to 100 characters after trimming; any script                                         |
| `email`        | Valid address, at most 254 characters, trimmed                                         |
| `phone`        | Optional; digits, spaces, parentheses, hyphens and a leading plus, with 7 to 15 digits |
| `notes`        | Optional; at most 500 characters after trimming                                        |

Empty optional fields count as absent. The schema lives in `src/reservations/reservation-schema.ts`, imports nothing that runs only on the server, and provides short messages that can be shown next to a field. Cabin rules come from `src/config/cabins.ts`.

**Table.** `reservations` stores a UUID primary key, a unique `submission_id`, a unique `reference`, the mission and cabin as a composite foreign key to `mission_cabins`, the guest fields, and `created_at` with time zone. Optional fields are nullable. A check keeps `guest_count` positive.

**Reference.** `VO-` followed by six characters from a cryptographically secure random source. The alphabet has no characters that are easily confused, such as 0 and O or 1 and I.

**Storing.** One transaction does the following:

1. Insert the reservation unless its `submission_id` already exists.
2. If it exists, change nothing. Return the stored reservation when every submitted field is the same, otherwise report a conflict.
3. If it was inserted, take one unit with a single conditional update that requires `available_units > 0`. When no row changes, roll back and report that the cabin is unavailable.

The transaction sets a local `lock_timeout` of 5 seconds, below the client's query timeout. A client timeout alone does not stop the server from applying a statement. When the outcome of a commit is unknown, `submissionId` makes the retry safe.

A mission that does not exist is a validation error on `missionId`, not a server error. The storing function receives the database and knows nothing about HTTP.

**Responses.** All are sent with `Cache-Control: no-store`.

| Status | Body                                                                                                 | When                                      |
| ------ | ---------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 201    | `{ "reservation": { "reference", "missionId", "cabinId", "guestCount" } }`                           | Stored                                    |
| 200    | The same body                                                                                        | The same submission was stored before     |
| 400    | `{ "error": { "code": "invalid_request", "message" } }`                                              | The body is not valid JSON                |
| 400    | `{ "error": { "code": "validation_error", "message", "fields": { "<field>": "<first message>" } } }` | A field breaks a rule                     |
| 409    | `{ "error": { "code": "cabin_unavailable", "message" } }`                                            | No unit is left                           |
| 409    | `{ "error": { "code": "submission_conflict", "message" } }`                                          | The same submission has different details |
| 500    | `{ "error": { "code": "internal_error", "message" } }`                                               | Anything unexpected                       |

Messages are safe to show to a visitor. Responses never contain guest details, and logs never contain the request body or guest details, including through database errors that quote parameters or row values.

The error body and headers are already built in `src/missions/missions-response.ts`. Extract what both endpoints need into one shared module instead of copying it.

**Tests.** Use PGlite through the existing helper and write these first:

- a valid request stores the reservation and takes exactly one unit
- the last unit can be taken once, and a rejected request stores nothing
- repeating a submission returns the same reference and takes no second unit
- repeating a submission with different details is a conflict and changes nothing
- occupancy is checked against the chosen cabin, and the other field rules are checked at their limits
- an unknown mission, invalid JSON and an unexpected failure give the documented responses
- an unexpected database failure does not put guest details in the log

## Acceptance criteria

- [ ] With a fresh PostgreSQL, every response in the table can be produced with `curl`
- [ ] Twenty simultaneous requests with different submissions for two remaining units store exactly two reservations and leave zero units
- [ ] Twenty simultaneous requests with the same submission store one reservation, take one unit, and all receive the same reference
- [ ] No guest detail appears in any response or log, including when the database fails during the insert
- [ ] `pnpm check` and `pnpm build` pass from a clean checkout without environment variables

## Verification

Use a temporary local PostgreSQL 18 container, as in 05. PGlite has a single connection, so check both simultaneous cases against the container through the running application.

## Commits

1. `feat(reservation): validate reservation requests`
2. `feat(reservation): store reservations and take a cabin`
3. `refactor(api): share error responses between endpoints`
4. `feat(reservation): accept reservations through the API`
5. `docs: describe the API`

Tests are committed together with the behaviour they cover.
