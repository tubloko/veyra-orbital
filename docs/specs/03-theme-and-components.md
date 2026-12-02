# 03. Theme and shared components

## Goal

The approved design direction in `docs/design/direction.md`, turned into one theme and a small set of shared components. Every later visual task uses them and defines no colour, type size, spacing step, easing or duration of its own.

## In scope

- Self-hosted fonts
- The theme as Tailwind CSS tokens, plus one way for scripts and 3D scenes to read them
- The motion preference
- Shared components: `Button`, `ButtonLink`, `TextLink`, `Wordmark`, `SkipLink`, `SiteHeader`, `SectionHeader`, `Reveal`, `Tally`, `DisclosureList`
- A component preview page available only in development

## Out of scope

- Hero, horizon shader, journey, station, sections, footer and reservation pages (04 and later)
- Form fields and radio rows, which arrive with the reservation flow (10)
- The final home page content; the placeholder page may stay as it is

## Design

**Source of truth.** Values come from `docs/design/direction.md`, sections 2 to 5. Where the direction and the prototype disagree, the direction wins; report each disagreement.

**Fonts.** Fraunces Variable with the optical size axis, roman and italic, and Hanken Grotesk Variable, both self-hosted through `next/font` from the Fontsource packages named in the direction. Latin subset only. Preload Fraunces roman and Hanken. Use the fallbacks from the direction with adjusted metrics so the swap does not move the hero title noticeably.

**Theme.** One file, `src/theme/theme.css`, imported by the global stylesheet, holds every interface token in Tailwind's `@theme`: colours, families, the fluid type scale with line height and tracking, named spacing, page margin, section gap, gutter, radii, durations and easing curves. Tailwind's default colours, font families, font sizes, radii, shadows, easing curves and spacing scale are removed, so a class that is not a token does not exist. If removing the default spacing scale breaks utilities that later tasks will clearly need, keep it and report why.

**Theme in scripts.** `src/theme/read-theme-token.ts` reads a token's CSS custom property at runtime, with typed token names and conversion of durations to milliseconds. Colours used only inside shaders and 3D scenes, which never appear in the interface, live in `src/theme/scene-colors.ts`: the horizon spectrum and the station materials and lights from the direction. Interface colours are never repeated there.

**Motion.** Follow the direction: the page is static by default, and an inline script in the head adds `motion-full` to the root element only when the visitor has not asked for reduced motion. It must not cause a hydration warning. CSS animates only under `.motion-full`. Scripts use `usePrefersReducedMotion`, which follows changes to the system setting while the page is open. Smooth anchor scrolling only with full motion.

**Components.** In `src/components/`, one component per file. Props stay narrow and variants are explicit unions.

| Component        | Responsibility                                                                                                                    |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `Button`         | Variants `primary` (amber pill), `quiet` (bone-faint outline pill), `loading` state with the amber progress line and a label      |
| `ButtonLink`     | The same appearance for navigation, using the Next.js link                                                                        |
| `TextLink`       | Underlined text link from the direction                                                                                           |
| `Wordmark`       | "VEYRA ORBITAL" in the wordmark style, linking home                                                                               |
| `SkipLink`       | Skips to the main content; visible on focus                                                                                       |
| `SiteHeader`     | Wordmark, three section links from 768 px, "Reserve"; sits over the hero without covering content                                 |
| `SectionHeader`  | Label, title with `text-wrap: balance`, optional lead; heading level is a prop                                                    |
| `Reveal`         | The rise-and-fade entrance when 12% is in view, once; content is visible without JavaScript and with reduced motion               |
| `Tally`          | 112 ticks in days of 16, number of lit ticks, optional special sunrise, sizes from the direction; one accessible text description |
| `DisclosureList` | Hairline rows, one open at a time, plus or minus mark, built on Radix Accordion                                                   |

Content and links that later tasks will change, such as the header links, live in `src/config/`.

**Preview page.** `/design-system` renders every component and state, every type token and every colour with its name, at real size. It returns a 404 in production builds.

**Tests.** Only for logic: how `Tally` splits ticks into days and which are lit, and how `read-theme-token` converts values. No snapshot tests.

## Acceptance criteria

- [ ] Every value in the direction's sections 2 to 5 exists as a token with the same value; nothing in `src/` hardcodes a colour, font size, easing or duration outside the theme files
- [ ] A Tailwind class for a removed default, such as `bg-blue-500` or `shadow-lg`, produces no CSS
- [ ] The preview page shows all components and states correctly at 375, 768, 1440 and 1920 pixels, with no horizontal overflow
- [ ] With reduced motion, nothing animates and everything is visible; changing the system setting while the page is open takes effect without a reload
- [ ] Every interactive component works by keyboard with the focus style from the direction, and `DisclosureList` announces its state to screen readers
- [ ] No hydration warning or console error on the preview page
- [ ] Fonts are served from our own origin and the build makes no request to a font service
- [ ] `/design-system` returns 404 in a production build
- [ ] `pnpm check` and `pnpm build` pass from a clean checkout

## Verification

Check the preview page in a real browser at the four widths, with and without reduced motion, by keyboard, and compare it side by side with the prototype at `docs/design/prototype/index.html`. Write the two listed tests first.

## Commits

1. `feat(theme): self-host fonts`
2. `feat(theme): add design tokens`
3. `feat(motion): respect the reduced motion preference`
4. `feat(ui): add shared components`
5. `feat(ui): add component preview page`
