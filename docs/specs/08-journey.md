# 08. Scroll-driven journey

## Goal

The story told by scrolling: launch, the climb, orbit and the first sunrise, and at the end of the page the return, so a visitor feels the trip before reading about it.

## In scope

- The journey section with the id `journey`, directly after the hero: scenes 1 to 3 from the direction
- The return scene, placed directly before the footer
- Their copy, in `src/config/`

## Out of scope

- The docking scene (scene 4), which needs the station model from task 07 and follows as task 08b
- Any change to the horizon module's interface

## Design

Scenes, layout, captions, mapping and motion come from `docs/design/direction.md`: section 5 "Journey" in the motion table, section 6 "Journey mapping", section 7 "Journey", section 8 for the copy. The journey in `docs/design/prototype/index.html` is the visual and behavioural reference.

**Scroll.** The section is pinned for the length the direction gives and scrubbed directly by scroll position with no smoothing, as in the prototype. Use `HorizonCanvas` with `describeJourneyHorizon` and `mapJourneyProgress` from `src/horizon/journey-mapping.ts`. Read the scroll position with a small hook of our own; add an animation library only if a measured problem requires it. The live canvas renders only while the section is on screen, so the hero and the journey never hold two live contexts at once.

**Altitude.** The altitude numeral follows the mapping and is announced to assistive technology only at the three captions, not on every frame.

**Return scene.** As the direction describes: the line straightens again, the tally shows all 112 sunrises lit, one sentence, no action. It may use a still or the live canvas, whichever keeps one live context at most.

**Reduced motion.** No pinning: three stacked stages, each with its still (`journeyLaunch`, `journeyMinuteThree`, `journeyOrbit`), altitude and caption, as in the prototype. The return scene is a still.

**Mobile.** Pinning uses `100svh` and must not jump when the mobile address bar shows or hides. Check it with a narrow viewport and touch scrolling.

**Tests.** Only for pure logic you add, such as turning the section's position into progress.

## Acceptance criteria

- [ ] Matches the prototype's journey at 375, 768, 1440 and 1920 pixels, at the start, middle and end of each scene
- [ ] Scrolling forwards and backwards at any speed never shows a blank, stale or jumping frame, and the scrub follows the scroll exactly
- [ ] At most one live WebGL context at any scroll position of the page
- [ ] With reduced motion, the stacked stages show all content and nothing moves; with JavaScript disabled, the content is readable
- [ ] At 375 px with 4× CPU throttling the scrub stays under 33 ms per frame; the measured numbers are reported
- [ ] Captions and the altitude are read correctly by a screen reader, without a flood of announcements
- [ ] No console errors or hydration warnings; `pnpm check` and `pnpm build` pass from a clean checkout

## Verification

Check in a real browser at the four widths with mouse wheel, touch emulation and keyboard scrolling, with and without reduced motion. Count WebGL contexts across a full scroll of the page.

## Commits

1. `feat(journey): pin and scrub the climb to orbit`
2. `feat(journey): tell the journey without motion`
3. `feat(journey): close with the return`
