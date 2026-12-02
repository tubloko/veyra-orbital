# 10. Reservation flow

## Goal

A visitor picks a departure, a cabin and their details, and receives a reference. The flow is calm, forgiving and impossible to break by double clicks, slow networks or a cabin selling out mid-way.

## In scope

- The `/reserve` route with its four steps
- Text field, checkbox, radio row and step indicator components, added to `src/components/` because no other task needs them yet but they are general
- Calendar file for the confirmation
- Tests for the flow logic

## Out of scope

- Window images in the cabin rows; render the component `CabinWindow` in `src/reservation/` as a round `night-raised` placeholder of the final size, which the integration step will switch to the horizon still from task 04
- The API, which exists (`docs/specs/05-missions-data.md`, `docs/specs/06-reservation-endpoint.md`)
- Changes to the home page

## Design

Layout, steps, copy and every state come from `docs/design/direction.md`, section 7 "Reservation flow" and the state list after it; tokens and components come from task 03. Step 3 and its states are in the prototype.

**Route and steps.** One route, `/reserve`, with the current step in the address (`?step=date`, `cabin`, `guests`, `confirmation`), so the browser's back button moves between steps. Answers are kept in session storage, so a refresh keeps them. A step whose earlier answers are missing redirects to the first missing step. `?cabin=solo|pair|suite` preselects a cabin, for the station's "Reserve [cabin]" action; arriving with a sold-out cabin keeps no cabin and shows the notice from the direction. The header's "Reserve" link in `src/config/navigation.ts` points to `/reserve`.

**Missions.** Fetched from `GET /api/missions` when the flow opens, with loading and error states and a retry. Availability shown is the fetched one; display names and descriptions of cabins live in `src/config/`.

**Step 3, "Who is flying?".** Fields from the shared `reservationSchema`: full name, email, optional phone, guest count when the cabin holds two, optional notes. A required consent checkbox about pre-flight training is checked only in the browser. React Hook Form with the Zod resolver. Errors appear on blur after a field was touched and on submit; on submit, focus moves to the first invalid field.

**Submitting.** A `submissionId` is created when step 3 is first submitted and reused for every retry of that attempt, also after a refresh. Responses:

| Response                          | Behaviour                                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------------------ |
| 201 or 200                        | Go to the confirmation with the reference                                                        |
| 400 `validation_error`            | Show each message on its field                                                                   |
| 409 `cabin_unavailable`           | Return to step 2 with refreshed availability and the sold-out notice; keep the guest details     |
| 409 `submission_conflict`         | Show the message above the action; keep the values                                               |
| 500, network error or no response | The "request failed" state from the direction; values kept; "Try again" resends the same attempt |

While a request is in flight, the fields are disabled and a second submission is impossible.

**Confirmation.** As the direction describes, including "Add to calendar", which downloads a valid iCalendar file for the departure and return dates as all-day events. The stored answers are cleared once the confirmation is shown.

**Accessibility.** Each step has one `h1`. On a step change, focus moves to the step title and the change is announced. Radio rows are a real radio group operable with arrow keys. Sold-out rows are disabled and their state is announced. Loading and errors are announced through a live region.

**Tests.** First, for the logic only: which step a set of answers allows, how responses map to the behaviours above, and the calendar file.

## Acceptance criteria

- [ ] A full reservation against a local database works by mouse, by keyboard alone and on a 375 px touch viewport
- [ ] Every row of the response table produces its behaviour, checked against the running API
- [ ] Double clicking the action and resubmitting after a simulated timeout store one reservation
- [ ] Back, forward and refresh at every step keep the answers and never show a step out of order
- [ ] The layout matches the direction at 375, 768, 1440 and 1920 pixels, with and without reduced motion
- [ ] No console errors or hydration warnings; `pnpm check` and `pnpm build` pass from a clean checkout

## Verification

Run the application against a temporary local PostgreSQL 18 container, migrated and seeded, never against the hosted database. Use the browser's network throttling and request blocking for slow and failed requests.

## Commits

1. `feat(ui): add form field components`
2. `feat(reservation): choose a departure and a cabin`
3. `feat(reservation): collect guest details and submit`
4. `feat(reservation): confirm with a calendar file`
