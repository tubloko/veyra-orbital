# 12. Release

## Goal

Everything a reviewer opens first is finished: the README, the AI notes, a test that proves the main path works end to end, and the live deployment.

## In scope

- One Playwright test of the main path: open the home page, start a reservation, choose a departure and a cabin, fill the details, and see a reference. It runs against a local production build with a temporary PostgreSQL database, and in continuous integration with a PostgreSQL service
- `README.md`: what the project is, the live URL, the stack and why, the architecture in a short diagram, how to run it locally, the scripts, the API, testing, deployment, and known limitations
- `AI_NOTES.md`: completed with how Claude was used for each part, three to five key prompts, the mistakes already recorded, and an honest account of what the author did rather than typed
- A final check of the production deployment

## Out of scope

- New features

## Acceptance criteria

- [ ] The browser test passes locally and in continuous integration, and fails when the reservation endpoint is broken
- [ ] A new developer can run the project from the README alone
- [ ] `AI_NOTES.md` answers the four questions in the brief and contains nothing invented
- [ ] The production deployment serves the latest `main`, and a reservation made there is stored

## Commits

1. `test(e2e): reserve a cabin end to end`
2. `ci: run the end-to-end test`
3. `docs: complete the README`
4. `docs: complete the AI notes`
