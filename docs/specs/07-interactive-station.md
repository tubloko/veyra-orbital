# 07. Interactive station

## Goal

The interactive centrepiece: a 3D model of Veyra Station a visitor can turn, with five rooms to choose. Choosing a cabin shows its window view and leads straight into the reservation with that cabin selected.

## In scope

- The station model, scene, interaction and room panel in `src/station/`
- Room data in configuration
- The section on the home page, with the id `station`

## Out of scope

- The docking scene of the journey, which reuses this model in task 08
- The other station section, with the rows "Your cabin", "The view" and "The day" (09)

## Design

Model, camera, light, materials, selection, input, mobile behaviour and layout come from `docs/design/direction.md`, section 6 "Station" and section 7 "Interactive station". The station in `docs/design/prototype/index.html` is the visual reference. Colours come from `src/theme/scene-colors.ts` and the theme. Window views are `HorizonStill` presets from task 04.

**Rooms.** Five rooms: the three cabins (Wake, Nadir, Prograde) and the shared rooms The Table and The Cupola. Cabin names, kinds and descriptions come from `src/config/cabins.ts`. Shared-room copy and every fact list live in `src/config/station-rooms.ts`. Shared rooms have no reservation action. A cabin's action, "Reserve [name]", links to `/reserve?cabin=<id>`.

**Libraries.** Three.js with React Three Fiber and drei, at versions that work together and with React 19. Code-split, so nothing of the 3D bundle loads until the section is within one viewport of the screen.

**The unselected view.** This was the weakest part of the prototype: plain cylinders lit flatly. The default framing must have the same drama as the selected state: the long lens, raking sunlight, the limb below, deep shadow on the far side. Improve materials and lighting within the direction's values before adding geometry.

**Quality levels.** Rendering happens only on demand, when the view changes or something animates, and only while the section is on screen. Below 768 px and whenever a frame takes longer than 24 ms, drop shadows and the environment map. When WebGL is unavailable, the room list and panel still work and show the window stills.

**Accessibility.** The canvas is decorative for screen readers. The room list is the real control: a group of buttons with the selected one marked, operable by keyboard. Arrow keys on the focused viewport turn the model. The panel's changes are announced. Vertical swipes over the model scroll the page.

**Tests.** Only for pure logic, if any: for example the quality decision from frame times, or the mapping from a room to its camera target.

## Acceptance criteria

- [ ] Matches the direction and the prototype at 375, 768, 1440 and 1920 pixels, and the unselected view looks finished
- [ ] Drag, touch, keyboard and the room list all select and turn as described; "Reserve [cabin]" opens the reservation with that cabin chosen
- [ ] No 3D code is requested before the section is near; the page's largest contentful paint and the hero are unaffected
- [ ] At 375 px with 4× CPU throttling in Chrome, interaction stays under 33 ms per frame; the measured numbers are reported
- [ ] Rendering stops when the section is off screen or nothing changes
- [ ] With WebGL disabled and with reduced motion, every room and its content remain usable
- [ ] No console errors or hydration warnings; `pnpm check` and `pnpm build` pass from a clean checkout

## Verification

Check in a real browser at the four widths, with mouse, touch emulation and keyboard, with reduced motion and with WebGL disabled. Measure frame times with Chrome's performance tools.

## Commits

1. `feat(station): model the station`
2. `feat(station): light and frame the scene`
3. `feat(station): choose rooms and show their views`
4. `feat(station): add the station to the home page`
