# VEYRA ORBITAL: design direction

Prototype: `docs/design/prototype/index.html`. Serve the directory with any static server. Add `?motion=reduced` or `?motion=full` to the address to override the system setting while testing.

## 1. The idea

**One line of light.** From orbit the whole sky a guest grew up under is a film about 3% of the screen high, and the sun crosses it 112 times in a week. The site is near-black, and the only image is that line: the edge of the Earth at sunrise, generated in code. It ignites in the hero, it is a flat horizon at launch that scroll bends into a curve by orbit, it sits under the station, and it is what you see through each cabin window. Time is never shown as days. It is shown as a tally of 112 ticks, sixteen to a day, and the tally is the second recognisable element.

What makes it recognisable: (1) the stratified horizon line, (2) the 112-tick tally, (3) very large light serif numerals beside quiet sans text, (4) nothing else. No stars: a camera exposed for sunlight sees none, and their absence is what separates this from every other space site.

**Where this departs from the suggested expression, and why.** The sunrise line, warm near-black, bone, amber and the serif are kept. Three things changed. The line is promoted from a hero image to the single visual system of the whole site, because one element used five ways is more memorable than five images. Amber stays the only interface accent, but the line itself carries the real physical spectrum from ember to thin blue, because a single-colour glow reads as generic "space" and the layered one reads as a photograph you have not seen before. The tally is new: it makes "112" something you can see and count, and it gives tiers, the journey and the reservation a shared unit.

## 2. Colour

| Token                | Value     | Role                                                      | Contrast on `night` |
| -------------------- | --------- | --------------------------------------------------------- | ------------------- |
| `color-night`        | `#0b0908` | Page background, text on amber                            | -                   |
| `color-night-raised` | `#15120f` | Image placeholders, raised surfaces                       | -                   |
| `color-hairline`     | `#2e2924` | Decorative dividers only, never a control boundary        | 1.38                |
| `color-bone`         | `#ece5d8` | Primary text, headings                                    | 15.86               |
| `color-bone-muted`   | `#a89f91` | Secondary text, labels, hints                             | 7.60                |
| `color-bone-faint`   | `#857c70` | Control borders, unlit ticks, disabled text, "(optional)" | 4.84                |
| `color-amber`        | `#f2a33a` | The one accent: primary action, focus, lit ticks, current | 9.53                |
| `color-amber-bright` | `#f7bd6b` | Hover of the primary action                               | 11.78               |
| `color-ember`        | `#ff8566` | Errors and sold-out notices only                          | 8.33                |

`night` on `amber` is 9.53 and on `amber-bright` 11.78. On `night-raised`, bone is 14.90, muted 7.14, faint 4.54. Text placed over the horizon image was measured in the prototype at all four widths: the lowest body-text ratio is 5.09 (launch caption over the pre-dawn sky) and the lowest large-text ratio is 7.08.

Horizon spectrum, used only inside the shader, from the surface upward: ember `#eb3d0d`, amber `#ff851a`, gold `#ffd685`, pale `#c7e0ff`, blue `#2457db`, deep `#08124d`. Never use blue or a gradient in the interface.

## 3. Typography

| Family                  | Use                            | Licence     | Source                                         |
| ----------------------- | ------------------------------ | ----------- | ---------------------------------------------- |
| Fraunces Variable       | Display, numerals, form values | SIL OFL 1.1 | `@fontsource-variable/fraunces@5.3.0` (`opsz`) |
| Hanken Grotesk Variable | Text, labels, controls         | SIL OFL 1.1 | `@fontsource-variable/hanken-grotesk@5.3.0`    |

Fraunces is always weight 300 with automatic optical sizing, roman and italic. Italic is reserved for one word per headline at most ("_sunrises._"). Fallbacks: `'Iowan Old Style', 'Palatino Linotype', Georgia, serif` and `'Helvetica Neue', Arial, sans-serif`.

Fluid scale, linear between 375 and 1920 pixels:

| Token            | 375 px | 1920 px | `clamp()`                                       | Family, line height, tracking           |
| ---------------- | ------ | ------- | ----------------------------------------------- | --------------------------------------- |
| `type-display-1` | 60     | 168     | `clamp(3.75rem, 2.112rem + 6.99vw, 10.5rem)`    | Fraunces, 0.95, -0.035em. Hero only     |
| `type-numeral`   | 56     | 128     | `clamp(3.5rem, 2.408rem + 4.66vw, 8rem)`        | Fraunces, 0.9 to 0.95, -0.03em          |
| `type-display-2` | 34     | 80      | `clamp(2.125rem, 1.427rem + 2.977vw, 5rem)`     | Fraunces, 1.02, -0.02em. Section titles |
| `type-display-3` | 28     | 48      | `clamp(1.75rem, 1.447rem + 1.294vw, 3rem)`      | Fraunces, 1.08. Names, prices, inputs   |
| `type-lead`      | 18     | 24      | `clamp(1.125rem, 1.034rem + 0.388vw, 1.5rem)`   | Hanken 400, 1.45                        |
| `type-body`      | 16     | 18      | `clamp(1rem, 0.97rem + 0.129vw, 1.125rem)`      | Hanken 400, 1.55                        |
| `type-label`     | 12     | 13      | `clamp(0.75rem, 0.735rem + 0.065vw, 0.8125rem)` | Hanken 500, uppercase, 0.14em           |

Fixed sizes: controls and navigation 15 to 16 px, hints 14 px, list names 22 px Fraunces. The wordmark is the label style at weight 600 and 0.32em tracking. Section titles use `text-wrap: balance`. Body measure is at most 31em.

## 4. Space, grid, radii, borders

- Spacing: `2xs` 4, `xs` 8, `sm` 12, `md` 16, `lg` 24, `xl` 32, `2xl` 48, `3xl` 64, `4xl` 96 px.
- Page margin: `clamp(1.25rem, 0.097rem + 4.919vw, 6rem)`, 20 to 96 px. Section gap: `clamp(6rem, 4.3rem + 7.249vw, 13rem)`, 96 to 208 px. Gutter: `clamp(1rem, 0.757rem + 1.036vw, 2rem)`.
- Grid: 12 columns from 1024 px, used as 5 + 4 + 3 (tiers) and 5 + 7 (reservation). One column below 1024 px. Content is left-aligned everywhere; nothing is centred.
- Radii: `999px` for buttons, `50%` for radios and the cabin window, `2px` for checkboxes and the skip link. Nothing else is rounded. No cards, no shadows, no glass.
- Borders: 1 px. Dividers use `hairline`; anything interactive uses `bone-faint`. Lists are rows separated by hairlines.
- Tally: 1 px ticks, 16 per day. Pitch 2 px, day gap 10 px, height 12 px below 768 px; pitch 4 px, gap 20 px, height 14 px above; pitch 3 px, gap 14 px inside tiers. Unlit `bone-faint`, lit `amber`. A special sunrise is a bone tick 1.7 times the height.
- Focus: `2px solid amber`, offset 4 px, on `:focus-visible`. Text fields instead grow a 2 px amber underline and their label turns amber.

## 5. Motion

| Token              | Value                            | Use                             |
| ------------------ | -------------------------------- | ------------------------------- |
| `duration-fast`    | 180 ms                           | Hover, colour, border           |
| `duration-base`    | 420 ms                           | Panels, underlines, tier detail |
| `duration-slow`    | 900 ms                           | Entrances, canvas fade-in       |
| `duration-sunrise` | 3000 ms                          | Hero sunrise                    |
| `ease-out`         | `cubic-bezier(0.16, 1, 0.3, 1)`  | Everything that enters          |
| `ease-in-out`      | `cubic-bezier(0.65, 0, 0.35, 1)` | Progress and loading            |

Motion is opt-in: the page is static by default and an inline script in the head adds `motion-full` only when the visitor has not asked for reduced motion. Only transforms and opacity animate.

| Moment          | Full motion                                                                                                                                                                          | Reduced motion                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Hero text       | Title lines rise from a mask, 1100 ms, second line 140 ms later. Lead at 520 ms, actions at 680 ms, tally at 1500 ms, each a 14 px rise with fade over 900 ms. Never waits for WebGL | Everything visible at first paint                                               |
| Hero sunrise    | Over 3000 ms: a hairline of glow spreads along the limb, the sun crests between 1050 and 3000 ms, tick 001 lights at 2160 ms. Clouds then drift very slowly; scrolling lifts the sun | One still frame of the finished sunrise. It changes only while scrolling        |
| Section headers | 18 px rise with fade, 900 ms, once, when 12% inside the viewport                                                                                                                     | Visible, no transition                                                          |
| Journey         | Section 380vh tall with a pinned 100svh scene, scrubbed directly by scroll with no smoothing. Captions cross-fade with a 16 px rise                                                  | No pinning. Three stacked stages, each with a still image, altitude and caption |
| Station         | Idle drift 0.05 rad/s until first touch. Drag is 1:1. Selection eases with `1 - exp(-5t)` (about 600 ms)                                                                             | No drift. Selection and keys apply instantly                                    |
| Panels, tiers   | 14 px rise with fade, 420 ms                                                                                                                                                         | Appear instantly                                                                |
| Field focus     | Amber underline grows from the left, 420 ms                                                                                                                                          | Underline appears instantly                                                     |
| Loading         | 2 px amber line fills the button over the request                                                                                                                                    | Label change only ("Holding Wake…")                                             |

Smooth anchor scrolling is on only with full motion.

## 6. The horizon and the station

**Horizon.** One fragment shader on a full-screen triangle, no library, so it starts before any 3D bundle. Units are viewport heights with the origin at the centre. Parameters: limb centre and radius, atmosphere height, glow spread along the limb, glow intensity, sun azimuth and elevation, light direction, surface time. In orbit: radius `clamp(1.9 × aspect + 0.2, 0.9, 3.4)`, top of the limb at -0.18 (-0.27 when the aspect ratio is under 0.8), centre 0.24 × aspect to the right, atmosphere 0.034 high, sun 0.006 above the limb. Space is exactly `color-night`; the planet is half that value. The surface is a sphere with fractal-noise cloud lit at a grazing angle, so only a crescent near the sun shows. Output is tone-mapped with `1 - exp(-1.25x)` and dithered by one 8-bit step. The same shader renders stills for the station backdrop, the cabin windows and the reduced-motion journey.

**Journey mapping.** `climb = progress / 0.9`. Altitude shown is `420 × climb^1.9`. Curvature goes from 1/70 to the orbit value with `climb^2.2`; atmosphere height from 0.4 to 0.034 and glow spread from 1.5 to the orbit value, both logarithmically; intensity from 0.6 to 1; the sun rises from -0.09 during the last 20%. Captions show at progress 0 to 0.27, 0.35 to 0.62 and 0.70 to 1.

**Station.** Three.js `0.187.0`, loaded only when the section is within one viewport. Procedural model on one spine: Wake (two cabins, aft), node, The Table, node, Prograde (forward); Nadir and The Cupola hang toward the Earth; a capsule is docked above; four solar wings, two radiators, one antenna.

- Camera: perspective, 22° vertical, fitted to a radius of 8.2 units; 0.78 of that distance when a room is selected; the scene shifts left to clear the panel from 1024 px.
- Light: sun `#ffd6a8` at 4.2 from the lower left (`-0.9, -0.14, 0.22`) with shadows; hemisphere `#14161c` over `#34506f` at 0.95 as earthshine; rim `#8fa4c8` at 0.3. ACES filmic tone mapping, exposure 1. Reflections come from a generated environment with a sun, a limb and a dim Earth.
- Materials: hull `#cbc4b6`, roughness 0.68, metalness 0.1, with a panel-line map; foil nodes `#8f6224`, roughness 0.55, metalness 1; arrays `#0a0d16` with a cell grid, roughness 0.34, metalness 0.5; glass `#0b0d12`, roughness 0.08, metalness 0.9; windows glow amber at 1.25.
- Selection: the room turns to face `(0.52, 0.2, 0.83)`, gains 20% amber emission, and the other rooms darken by 60%. Hover is 40% of the selected emission.
- Input: drag 0.006 rad per pixel; `touch-action: pan-y` so vertical swipes still scroll; arrow keys turn 15° on the focused viewport; every room is also a button outside the canvas, and that list is the keyboard and screen-reader equivalent.
- Mobile: pixel ratio capped at 1.5 below 768 px (2 above), 1024 px shadow map (2048 above), square viewport, rendering only when something changes and the section is on screen. The implementation should also drop shadows and the environment map when a frame takes longer than 24 ms, and must keep the room list working when WebGL is unavailable, as the prototype does.

## 7. Layout

**Header.** Absolute over the hero: wordmark left, three text links centred from 768 px, "Reserve" right.

**Hero.** 100svh. Text in the top left, at most 60rem wide: label, two-line title, lead, primary action plus one text link. The limb enters bottom left and peaks at about 70% across, where the sun is. Tally with "Sunrise 001 of 112" in the bottom left.

**Journey.** Five pinned scenes that share the hero's layout: text top left, horizon below, a "Launch to Orbit" hairline bottom right. (1) Launch, 0 km. (2) Minute three, 100 km. (3) Orbit, 420 km, first sunrise. The prototype ends here. (4) Docking: the station model enters small against the line and grows; the altitude numeral is replaced by distance to the station. (5) Return, placed after the reservation call: the line straightens again, the tally shows 112 lit, one sentence, no action.

**Station section** (cabins, views, experiences). Three full-width rows separated by hairlines, each 5 + 7: a `display-2` name and three-line description left, a 16:9 horizon still right. Rows: "Your cabin", "The view", "The day" (the table, the cupola, the walk). No icons.

**Interactive station.** Title and one-line hint, then a stage about 96svh high. From 1024 px the room list sits bottom left (15rem) and the room panel is centred on the right (26rem at most); the model is behind both with a night scrim under the text. Below 1024 px: square model, two-column room list, panel underneath. The panel shows a round window with that room's view, label, name, description, a fact list and "Reserve [cabin]".

**Mission tiers.** One list, three rows, one open at a time. Row: numeral, name, one-line summary with price, plus or minus mark. Open row: tally left, description and fact list in the middle, price and action right. Only the open row has an amber action.

| Tier     | Numeral   | What it is                                                 | From                    |
| -------- | --------- | ---------------------------------------------------------- | ----------------------- |
| Resident | `112`     | The week: own cabin, the table, the cupola                 | $2.8 million per guest  |
| Walker   | `111 + 1` | Resident plus a 40-minute tethered walk timed to a sunrise | $4.1 million per guest  |
| Charter  | `112 × 7` | All four cabins and all seven places on one mission        | $21 million per mission |

**FAQ.** Two columns from 1024 px: `display-2` title left (5), a hairline disclosure list right (7) using the tier row behaviour. **Footer.** One hairline, wordmark, "Sunrise 112, then home.", legal links in `bone-muted`.

**Reservation flow.** One page per step. Header label "Reservation · Step n of 4" and a question as the title. A numbered step row; the current number is amber. From 1024 px, a summary column (5) beside the step (7). The summary lists mission, dates and the cabin, and in step 3 the cabin stays editable there as radio rows with availability.

| Step | Title                   | Content                                                                                                                      |
| ---- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1    | "When do you leave?"    | Six departures (VO-01 to VO-06) as radio rows: date in `display-3`, return date, cabins left. Fully booked rows are disabled |
| 2    | "Which window?"         | Three cabin radio rows with the window still, name, kind and availability                                                    |
| 3    | "Who is flying?"        | Prototyped. Name, email, optional phone, training consent. Action "Hold my cabin"                                            |
| 4    | "Sunrise 001 is yours." | Summary rows, tally with tick 001 lit, reference number, "Add to calendar". No amber action                                  |

Cabins:

| Identifier | Display name | Kind                      | Faces                | Description                                                               |
| ---------- | ------------ | ------------------------- | -------------------- | ------------------------------------------------------------------------- |
| `solo`     | Wake         | Cabin for one, two aboard | Back along the orbit | A single berth at the rear. Every sunset, from the first red to the last. |
| `pair`     | Nadir        | Cabin for two             | Down, at the Earth   | The window is in the floor.                                               |
| `suite`    | Prograde     | Suite for two             | Forward              | The largest cabin. Every sunrise comes straight at you.                   |

States, shared by every step: **default** (bone-faint underline or ring); **hover** (bone-muted); **focus** (amber underline and label, or the amber outline); **error** (ember underline, label and message under the field, hint replaced, focus moves to the first invalid field); **loading** (fields disabled and faint, button becomes an amber outline reading "Holding [cabin]…"); **sold out** (dashed ring, name struck through in bone-faint, "Sold out. Free on [next date]", not selectable; arriving with a sold-out cabin keeps the previous choice and shows an ember notice); **request failed** (ember sentence above the action, values kept, action reads "Try again"); **held** (the form is replaced by a `display-2` sentence and one quiet button).

## 8. Voice

Short declarative sentences. Concrete numbers and objects: 420 kilometres, ninety minutes, 7.7 kilometres a second, nine seats. Second person, present tense. Dry rather than excited; one understated line per section at most ("Nobody gets used to it."). Time is counted in sunrises. Never: "journey of a lifetime", "the final frontier", "the stars", exclamation marks, awards, quotes, partners. Errors say what to do. Buttons say what happens: "Reserve a week", "Hold my cabin".

Final hero copy:

- Label: First guests · 21 March 2031
- Title: One week. 112 _sunrises._
- Lead: Seven nights aboard Veyra Station, 420 kilometres up. The sun rises every ninety minutes. Nobody gets used to it.
- Actions: Reserve a week · See the station
- Count: Sunrise 001 of 112
