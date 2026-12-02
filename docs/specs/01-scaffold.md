# 01. Scaffold

## Goal

A running Next.js application with the rules from `CLAUDE.md` enforced by tools rather than by memory, locally and in continuous integration. Every later task builds on it.

## In scope

- Next.js application with the App Router, React, strict TypeScript and Tailwind CSS
- ESLint, Prettier, Vitest
- GitHub Actions workflow
- A minimal placeholder page
- A short `README.md`

## Out of scope

- Visual design, fonts, theme values and shared components (02, 03)
- 3D, animation, form, database and browser-test dependencies; each arrives with the task that uses it
- Deployment (04)
- Git hooks; continuous integration is the gate

## Design

**Versions.** Use the current stable release of each package, with these constraints:

- TypeScript 6.0.x. `typescript-eslint` does not support 7 yet.
- ESLint 10. If a plugin bundled with `eslint-config-next` does not work with it, use the latest ESLint 9 together with the newest compatible `eslint-plugin-unicorn`, and report the reason.
- Node.js 24, declared in `engines` and `.node-version`. pnpm, pinned through `packageManager`.
- `package.json` is private, named `veyra-orbital`, and lists only packages used by this task.

**Structure.** Source lives in `src/`, routes in `src/app/`. The import alias `@/*` points to `src/*`. Do not create empty directories for later tasks.

**Scripts.**

| Script         | Purpose                                                       |
| -------------- | ------------------------------------------------------------- |
| `dev`          | Development server                                            |
| `build`        | Production build                                              |
| `start`        | Serve the production build                                    |
| `lint`         | ESLint, failing on warnings                                   |
| `format`       | Write Prettier formatting                                     |
| `format:check` | Check Prettier formatting                                     |
| `typecheck`    | Generate Next.js route types, then run `tsc` without emitting |
| `test`         | Run Vitest once; passes while no tests exist                  |
| `check`        | `format:check`, `lint`, `typecheck`, `test` in order          |

**TypeScript.** `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride` and `noFallthroughCasesInSwitch`.

**ESLint.** One flat configuration built on the Next.js core-web-vitals and TypeScript presets, with `eslint-config-prettier` last. Add these rules as errors:

- `max-lines`: 400, counting blank lines and comments. Turn it off for configuration files and `src/config/**`, where uniform data will live.
- The `eslint-plugin-unicorn` rule that rejects abbreviated names. Enable only this rule from the plugin, not its preset. Allow names that are universal or required by React and Next.js: `props`, `ref`, `params`, `env`, and their usual compounds such as `searchParams` and `generateStaticParams`. File names are checked too.
- `@typescript-eslint/no-explicit-any` and `@typescript-eslint/no-non-null-assertion`
- `no-console`
- `no-warning-comments` for `todo`, `fixme` and `xxx`
- `@eslint-community/eslint-comments/require-description`, or an equivalent maintained rule, so that a disabled rule always has a reason
- Unused disable directives are reported

**Prettier.** Single quotes, trailing commas, 100 columns, and the Tailwind class-sorting plugin. Generated files and the lockfile are ignored. Markdown is formatted too.

**Vitest.** Node environment, tests next to the source as `*.test.ts`, and the `@/*` alias resolved.

**Continuous integration.** One workflow runs on pushes to `main` and on pull requests: install with a frozen lockfile, then formatting, lint, types, tests and build as separate steps so a failure is easy to locate. It caches the pnpm store, has read-only repository permissions, and cancels superseded runs on pull requests only, so every commit on `main` gets a result.

**Page.** `src/app/layout.tsx` sets `lang="en"` and metadata: title "Veyra Orbital" and a one-sentence description. `src/app/page.tsx` renders a `main` element with the company name as the only `h1`. Remove all generator demo content and assets.

**README.** What the project is, requirements, how to run it, the scripts, and links to `CLAUDE.md`, `docs/plan.md` and `AI_NOTES.md`.

Keep the existing `CLAUDE.md`, `AI_NOTES.md`, `.gitignore` and `docs/` content. Reformatting Markdown with Prettier is fine.

## Acceptance criteria

- [ ] `pnpm install --frozen-lockfile`, `pnpm check` and `pnpm build` succeed from a clean checkout
- [ ] `pnpm dev` serves the page without console errors
- [ ] Each of these makes `pnpm lint` fail when added temporarily: a 401-line source file, a variable named `btn`, an explicit `any`, a non-null assertion, a `console.log`, a TODO comment, a disable directive without a description
- [ ] A type error makes `pnpm typecheck` fail, and a badly formatted file makes `pnpm format:check` fail
- [ ] No generator demo content, unused dependency or comment that narrates code remains
- [ ] Everything in the repository is in English

## Verification

Run every command above. Test the lint rules with temporary files and delete them afterwards. No permanent tests belong to this task because it contains no logic.

## Commits

1. `chore: scaffold Next.js application`
2. `chore: enforce code conventions with ESLint and Prettier`
3. `test: set up Vitest`
4. `ci: check every push and pull request`
5. `docs: add README`

`check` may grow commit by commit. Each commit passes the checks that exist at that point.
