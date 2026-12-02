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

After two review rounds the lead session settles whatever is still open itself, and verifies the final fixes by reading the diff and running the checks, so the loop always ends.

### Who did what

| Part                                    | Spec        | Implementation  | Review                      |
| --------------------------------------- | ----------- | --------------- | --------------------------- |
| Plan, conventions, task specs, merges   | Lead (Opus) | Lead (Opus)     | The author                  |
| 01 Scaffold, lint, CI                   | Lead        | Sonnet subagent | Opus subagent               |
| 02 Design direction and prototype       | Lead        | Fable subagent  | The author, who approved it |
| 03 Theme and shared components          | Lead        | Sonnet subagent | Opus subagent               |
| 04 Horizon shader and hero              | Lead        | Opus subagent   | Opus subagent               |
| 05 and 06 Database and reservation API  | Lead        | Sonnet subagent | Opus subagent               |
| 07 and 08b Interactive station, docking | Lead        | Opus subagent   | Opus subagent               |
| 08 Scroll-driven journey                | Lead        | Opus subagent   | Opus subagent               |
| 09 Landing sections and copy            | Lead        | Sonnet subagent | Opus subagent               |
| 10 Reservation flow                     | Lead        | Sonnet subagent | Opus subagent               |
| 12 End-to-end test                      | Lead        | Sonnet subagent | Lead, then CI on GitHub     |
| README and these notes                  | Lead        | Lead            | The author                  |

Parallel tasks ran in separate git worktrees and were merged into `main` with merge commits, so the history shows every branch as it happened.

## Key prompts

The author wrote to Claude in Ukrainian; the first three are translated, the last two are quoted from the lead session's prompts to subagents.

**1. Starting the project.**

> Here is the test task. Read it first, then we will build a plan.

The lead session read the brief, checked the tools on the machine, and asked one question before planning: when the task arrived, because that set the deadline.

**2. The working agreement.** The author's reply to the first plan, which became [CLAUDE.md](CLAUDE.md):

> CLAUDE.md: at minimum the conventions such as DRY, SOLID, KISS, think what else. Self-documenting code, full variable names except for commonly accepted abbreviations. Lint and Prettier of course. Files at most 400 lines, more only for configuration or uniform data. No AI comments in the code, only what is necessary. We can try TDD, but no tests for the sake of tests. Set up CI. The way we work: we approve a plan (if a library exists for something, we use it), you write a spec, an independent subagent implements it strictly (it can be Sonnet), an independent subagent reviews it, and so on in a loop until done. Write down commit rules; they ask for no squashing, so commit every time and split the plan into such parts. Theme and components are a shared configuration, everything in one place. Every file in the repository is in English only.

**3. The design.**

> After the plan is approved, ask a Fable subagent to make us a "wow" design.

The lead session turned this into a spec with the audience, the starting idea of 112 sunrises, quality references, things to avoid, the five moments to prototype and the acceptance criteria. The result is [docs/design/direction.md](docs/design/direction.md) and the prototype next to it.

**4. An implementer brief** (task 06, shortened):

> Read CLAUDE.md first, then docs/specs/06-reservation-endpoint.md. Implement that spec completely and nothing beyond it. A known trap: Drizzle puts query parameters into its error messages, and the logger logs messages, stacks and causes. Solve this so that no guest detail can reach the log for any failure. If the spec is wrong, stop and report instead of guessing. Write the listed tests first and see them fail for the right reason. Verify every acceptance criterion by actually running it. Report anything that went wrong, stated factually; this feeds the project's AI notes.

**5. A reviewer brief** (task 05, shortened):

> You are the independent reviewer. Judge only the spec and the code. Verify the acceptance criteria yourself by running them. Pay particular attention to whether the tests would fail if the behaviour broke (change the code in your clone to check), behaviour when the database is unreachable or slow, and the pool in a serverless deployment. A finding is blocking when it is a bug, a missed criterion, a broken rule from CLAUDE.md, or an accessibility or performance regression. Taste is not blocking. Do not invent findings to fill the list.

The reviewer briefs never contained the implementer's explanation, only the spec, the rules and the commit range.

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

### Overbooking hidden behind a timeout (task 06)

The reservation endpoint passed every concurrency test: twenty simultaneous requests for two cabins stored exactly two reservations. The reviewing agent then made one insert hang longer than the client's query timeout, using a slow trigger and, separately, a proxy that stalled the network. The client gave up, but its rollback was never sent, so the connection went back to the pool with the transaction still open. The next reservation committed both inserts while taking only one cabin. The fix is a transaction time limit enforced by PostgreSQL itself, shorter than the client's limit, so the server always ends a stuck transaction first.

### Committing past a failing check (task 06)

While fixing the review findings, the implementing agent chained its commands with `;`, saw a type error and committed anyway. Two commits on `main` do not pass the type check on their own; the next commit fixes them. In the same round, a shell heredoc turned the escape `\0` into a real NUL byte inside a source file, which the agent noticed when git started treating the file as binary. The project does not rewrite history, so both mistakes stay visible, each followed by its fix.

### Parallel agents started from the wrong commit (tasks 04 and 10)

The lead session started two implementing agents in automatically created git worktrees. Those worktrees were branched from the last pushed commit, not from the local `main`, so they had neither the task specs nor the theme and components. One agent noticed the missing spec, tried to fast-forward its branch, was refused by the permission system and stopped to report instead of working around the refusal. The other had already started. The lead session stopped it, created both worktrees from local `main` itself and restarted the tasks. Nothing had been implemented on the wrong base.

### A fix that made things worse (task 04)

The first review noted that phones without high-precision fragment shaders could not compile the horizon shader. The implementing agent added a medium-precision fallback, and on its own laptop the result looked identical, because that GPU runs medium precision at full precision anyway. The reviewing agent simulated the shader with every operation rounded to 16-bit floats: the noise hash overflowed to infinity, every cloud sample became NaN and most of a phone screen would have been drawn in a broken colour. Before the "fix", those phones had shown the approved static horizon. The final change treats such GPUs as having no WebGL, so they get the static horizon again. The lesson for this project: a check that cannot reproduce the target condition does not verify a fix for it.

### A number nobody checked (task 09)

The design agent wrote that a charter takes "all four cabins and all seven places", shown as `112 × 7`. The cabins it had defined itself hold one, one, two and two guests: six. The implementing agent copied the copy faithfully. The reviewing agent, asked to read the page as a sceptical buyer, added the berths up and caught it. The direction and the page now say six.

### Fixed for one angle, broken for another (task 07)

The first review found that a vertical swipe over the 3D station on a phone tilted it and stopped its idle drift. The fix ignored vertical movement and counted only sideways travel, and the implementing agent verified it with a straight vertical swipe. The second review tried diagonal thumb scrolls, which is how people actually scroll: at about 27° off vertical, the few pointer events Chrome sends before it scrolls already contained more than the 6 px sideways threshold. The final rule starts a touch drag only when sideways movement dominates. Testing one idealised gesture was not enough.

## What the author did

No code in this repository was typed by hand. The author's work was directing and deciding:

- setting the working agreement above, which became the project's rules
- choosing the models for each kind of work and the review loop
- approving the plan and the design direction, and rejecting or changing proposals along the way
- signing in to Neon and Vercel, so that credentials never passed through the conversation
- reading the results and the live site, and deciding what to submit

The walkthrough video was also made by Claude: a Playwright script in `video/` records the site and the code view against a throwaway database and adds the captions, and ffmpeg assembles the result. Running `pnpm video` reproduces it.

Every decision that changed the approved design is recorded in the specs: the station-row stills (spec 04 and 09), the six-guest charter (direction and spec 09), and the framing radius of the station (spec 07 review).
