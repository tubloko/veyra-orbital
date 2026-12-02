# VEYRA ORBITAL

Launch website for a fictional company selling week-long stays on a private space station. The site must feel premium, calm and cinematic. The brief, scope and task list live in `docs/plan.md`.

## Language

Every file in this repository is written in English: code, documentation, specs, commit messages and interface copy.

## Workflow

Each task in `docs/plan.md` goes through the same loop:

1. **Plan.** The author approves the plan. If a maintained library solves the problem well, use it instead of writing our own.
2. **Spec.** The lead session writes `docs/specs/NN-name.md` from `docs/specs/TEMPLATE.md`.
3. **Implement.** A fresh subagent implements the spec and nothing beyond it. If the spec is wrong or ambiguous, it stops and reports instead of guessing.
4. **Review.** A different fresh subagent reviews the diff against the spec and this file. It receives no explanation from the implementer.
5. **Repeat** steps 3 and 4 until the reviewer reports no blocking findings. After two rounds the lead session settles whatever is still open.

A finding is blocking when it is a bug, a missed acceptance criterion, a broken rule from this file, or an accessibility or performance regression. Taste is not blocking.

Two subagents never edit the same files at the same time.

Visual work is checked in a real browser at 375, 768, 1440 and 1920 pixels before it is called done.

When Claude gets something wrong, record it in `AI_NOTES.md` as it happens: what went wrong, how it was noticed, how it was fixed. Only real events go there.

## Engineering principles

- **KISS.** Choose the simplest solution that meets the spec.
- **YAGNI.** Build nothing for a requirement that does not exist yet.
- **DRY.** Keep each piece of knowledge in one place. Similar-looking code with different reasons to change is not duplication.
- **SOLID, applied to React and TypeScript.** One reason to change per module, composition over configuration flags, narrow props, and domain logic that does not depend on frameworks or the database.
- **Validate at the boundary.** Parse external input once with Zod, then trust the types.
- **Fail visibly.** Never swallow an error. Every request has loading, error and success states.

## Code conventions

- Use full, descriptive names. Only universally accepted abbreviations are allowed, such as `id`, `url`, `api`, `props` and `ref`.
- TypeScript runs in strict mode. Do not use `any`, non-null assertions or unexplained type casts.
- Files stay under 400 lines. Configuration and uniform data may be longer.
- Code explains itself through names and structure. Write a comment only for a reason the code cannot express, such as a browser bug or a non-obvious constraint. Never narrate what the code does.
- Prefer named exports, except where the framework requires a default export.
- Leave no dead code, commented-out code or leftover logging.
- ESLint and Prettier decide style. Do not disable a rule without a stated reason.

## Shared theme and components

- Colours, typography, spacing, radii, easing and durations are defined once in the shared theme. Components and 3D scenes read from it and never hardcode these values.
- Reusable interface components live in one shared directory. Check there before creating a new one.
- Interface copy and domain data, such as cabins, missions and tiers, live in configuration rather than inside components.

## Motion, accessibility and performance

- Every animation has a reduced-motion equivalent that keeps the content and meaning.
- Everything interactive works with a keyboard and has a visible focus state. 3D interactions have an equivalent outside the canvas.
- Text and main actions never wait for 3D to load.
- Animate transforms and opacity rather than layout properties.

## Testing

Write the test first for logic that can be wrong in ways a person would not notice: validation, seat availability, reservation rules and calculations. Test behaviour through public interfaces.

Do not write tests for static markup, styling, library behaviour or coverage numbers.

## Commits

- Use Conventional Commits, for example `feat(reservation): validate guest details`.
- One logical change per commit, made as soon as it works. Split a task into several commits when it has several logical steps.
- Every commit passes formatting, lint, type checks and tests.
- Never squash, amend pushed commits, rewrite history or force-push. The real history is part of the deliverable.
- Never commit secrets. Document required variables in `.env.example`.
