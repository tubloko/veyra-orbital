# 04. Horizon and hero

## Goal

The first three seconds: the sunrise over the edge of the Earth behind the hero, and a horizon module that every later section reuses for its live scenes and still images. The application becomes ready for deployment.

## In scope

- The horizon module in `src/horizon/`
- The hero section and the home page that contains it
- Page metadata
- Deployment readiness for Vercel

## Out of scope

- The journey, station, sections, footer and reservation flow (07 to 10); this task only provides what they will call
- The deployment itself, which the lead session performs after review

## Design

Values, copy and behaviour come from `docs/design/direction.md`: section 5 for motion, section 6 for the horizon, section 7 for the hero, section 8 for the copy. The shader in `docs/design/prototype/index.html` is the visual reference; port its look, not its structure.

**Horizon module.**

| Part            | Responsibility                                                                                                                                                                                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Shader          | One fragment shader on a full-screen triangle, with the parameters from direction section 6 as uniforms. Spectrum colours come from `src/theme/scene-colors.ts`; the night colour comes from the theme                                                                                                 |
| Parameters      | One typed parameter object, named presets (`orbit` and one per still the direction mentions: each cabin window, the three station rows, the three reduced-motion journey stages), and pure functions for the hero sunrise timeline and the journey mapping from direction section 6                    |
| Renderer        | Plain WebGL with no library. Renders a parameter object at a size, caps the pixel ratio at 1.5 below 768 px and 2 above, uses fewer noise octaves below 768 px, handles a lost context, and reports when WebGL is unavailable                                                                          |
| `HorizonCanvas` | A live client component. Renders only while on screen and while the document is visible. Takes a function from time to parameters, so the hero and the journey can drive it                                                                                                                            |
| `HorizonStill`  | Renders a preset once into an image through one shared off-screen renderer, cached by preset and size, so stills never create their own WebGL context. Decorative by default. Shows the static fallback from the prototype when WebGL is unavailable or until the image is ready, without layout shift |

**Station-row stills.** Neither the direction nor the prototype defines them, so they reuse existing views reframed for 16:9: "Your cabin" uses the Prograde sunrise, "The view" the Cupola earth (later replaced by a grazing-light reframing of the station backdrop, see spec 09), and "The day" the Wake sunset. Only the framing changes; lighting and colour stay those of the source view. Decided during implementation on 2 December 2026.

**Hero.** Layout, copy, entrance and sunrise as the direction describes. The text never waits for the shader or for JavaScript. The primary action links to the reservation route `/reserve`, which task 10 creates; the secondary link goes to `#station`. The tally shows sunrise 001 of 112. With reduced motion the sunrise is one still frame that changes only while scrolling. The header from task 03 sits over the hero.

**Home page.** `src/app/page.tsx` contains the header and the hero inside `main`. Later tasks add their sections below it.

**Metadata.** Title "Veyra Orbital. One week, 112 sunrises.", the hero lead as the description, `theme-color` set to the night colour, and the colour scheme declared dark.

**Deployment readiness.** Attach the database pool with `attachDatabasePool` from `@vercel/functions`, so idle connections close before an instance is suspended. Add `vercel.json` placing functions in `cle1`, next to the database in `us-east-2`.

**Performance budget.** The hero's largest contentful paint is text. On a 375 px viewport with 4× CPU throttling in Chrome, the hero shader keeps frame time under 33 ms; at 1440 px without throttling, under 16 ms. Measure both and report the numbers. If the mobile budget fails, reduce octaves or resolution further before anything else.

**Tests.** Only for pure logic: the sunrise timeline, the journey mapping and the pixel-ratio choice.

## Acceptance criteria

- [ ] The hero matches the prototype at 375, 768, 1440 and 1920 pixels, with and without reduced motion
- [ ] With JavaScript disabled or WebGL unavailable, the hero text, actions and a static horizon are visible and nothing is broken
- [ ] The page uses exactly one live WebGL context while the hero is on screen, and none once it has scrolled away
- [ ] A test page in development that shows several `HorizonStill` images at once creates no additional WebGL context
- [ ] The performance budget holds, with the measured numbers reported
- [ ] Largest contentful paint is the hero title, cumulative layout shift is below 0.05, and there are no console errors or hydration warnings
- [ ] `pnpm check` and `pnpm build` pass from a clean checkout without environment variables

## Verification

Compare with the prototype in a real browser at the four widths. Use Chrome's performance tools for frame times and the console for WebGL contexts. Write the listed tests first.

## Commits

1. `feat(horizon): render the horizon shader`
2. `feat(horizon): add live canvas and shared stills`
3. `feat(hero): add the hero`
4. `chore(deploy): prepare for Vercel`
