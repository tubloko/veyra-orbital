# AI notes

This file is kept during the work, not reconstructed at the end.

## How Claude is used

Claude Code is the main tool for this project. The working rules are in [CLAUDE.md](CLAUDE.md), and every task follows the same loop:

1. The author and the lead Claude session agree on a plan.
2. The lead session writes a spec.
3. An independent subagent implements the spec.
4. Another independent subagent reviews the result.
5. The loop repeats until no blocking findings remain.

Implementation and review are separated on purpose: a reviewer who has not seen the implementer's reasoning judges only the spec and the code.

## Key prompts

Added as the work progresses. The first one is [CLAUDE.md](CLAUDE.md) itself.

## Where Claude got it wrong

### A check that passed in one browser and failed in another (task 01)

The implementing agent reported that the page had no console errors. The reviewing agent loaded the same page in a fresh Chrome profile and found a 404 error for the missing favicon. The fix was a placeholder icon. The first check had used a browser that did not show the failed request.

### Continuous integration that could skip commits (task 01)

The workflow was meant to give every commit on `main` a result. The implementing agent turned off cancellation of running jobs, but all pushes still shared one concurrency group, and GitHub cancels an older pending run when a newer one queues. The reviewing agent found this by comparing the workflow with the GitHub documentation. Each push now has its own group.

### A lint rule that no longer exists (task 01)

The implementing agent first configured `unicorn/prevent-abbreviations` from memory. The installed version of the plugin had replaced it, and ESLint rejected the configuration. The agent read the installed package, found `unicorn/name-replacements`, and used that instead.

### A database pool that worked only when everything went well (task 05)

The implementing agent met the criterion "an unreachable database returns a 500 response" by testing a refused connection, which fails at once. The reviewing agent also tried a server that accepts connections and never answers, and the endpoint hung for more than 150 seconds. It then closed an idle connection from the server side, and a plain Node.js process crashed on the unhandled error. The pool now has connection and query time limits and logs idle connection errors.

### Tests that passed for the wrong reason (task 05)

The test for ordering missions by departure used the identifiers `earlier` and `later`, which are also in alphabetical order. The reviewing agent removed the ordering by date and every test still passed. The identifiers now sort the opposite way. The same review found that a time-zone bug in date handling would have gone unnoticed on a machine running in UTC, so the dates are now tested in two time zones.
