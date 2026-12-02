# 02. Design direction

## Goal

A distinctive visual direction for VEYRA ORBITAL, shown as a working prototype the author can open, judge and approve. Everything visual built later follows it. Design, typography and motion carry the most weight in this project, so this task aims for memorable, not merely tidy.

## In scope

- `docs/design/direction.md`: the written direction
- `docs/design/prototype/index.html`: a self-contained interactive prototype

## Out of scope

- Application code, shared components and theme files (03 and later)
- The complete site; the prototype shows only the moments listed below
- Real form submission, database and deployment

## Design

**Audience and tone.** Wealthy, design-conscious travellers. Premium, calm, cinematic. Someone should want to book after ten seconds.

**Starting idea.** The station circles the Earth about 16 times a day, so a week holds roughly 112 sunrises. Suggested expression: the sunrise line on the edge of the Earth, a warm near-black, bone and one amber accent, an expressive serif for display type. The idea of 112 sunrises stays. The expression may be replaced by a stronger one, with the reason stated in the direction.

**Quality references.** arianatmar.com, linear.app and stripe.com, for typography, spacing, motion and detail. Do not copy their layouts or assets.

**Avoid** the expected look of the subject and of generated pages: neon blue and purple gradients, glass cards, starfield wallpaper, technical heads-up displays, rows of identical icon cards, and gradient text.

**Moments in the prototype.**

1. Hero, including its entrance during the first three seconds and the main action
2. One transition of the scroll journey, from launch to orbit, driven by scroll position
3. The interactive station: rotates by drag, modules can be selected, and selecting one reveals a cabin. A simple procedural model is enough, but its lighting, materials and framing must show the intended quality
4. One mission tier layout
5. One reservation step with default, focus, error and loading states

**Copy.** Real English copy in the voice of the brand, with no placeholder text. Short sentences, concrete details, no science-fiction clichés. Invent no awards, press quotes, partners or customer testimonials.

**Technique.** Plain HTML, CSS and JavaScript in one file. Libraries may come from a CDN with pinned versions. Use fonts with an open licence. Imagery is generated in code; no stock photographs.

**Written direction.** At most 250 lines, precise enough for another developer to implement without asking:

- The idea in one paragraph, and what makes the site recognisable
- Colour tokens with values, roles and contrast ratios for text pairs
- Typefaces, licences, and a fluid type scale for 375 to 1920 pixels
- Spacing, grid, radii and borders
- Motion: durations, easing curves, entrance and scroll rules, and the reduced-motion equivalent of each
- 3D: lighting, materials, camera, and how it simplifies on mobile
- Layout of every landing section and the reservation flow, including those absent from the prototype
- Voice, with the final hero copy

## Acceptance criteria

- [ ] The prototype opens through a local static server without console errors
- [ ] All five moments work by mouse, touch and keyboard
- [ ] Hero text and the main action are visible before 3D has loaded
- [ ] No horizontal overflow or clipped text at 375, 768, 1440 and 1920 pixels
- [ ] With reduced motion, all content remains visible and nothing moves without user input
- [ ] Body text meets a 4.5:1 contrast ratio, and large text and controls meet 3:1
- [ ] Values in the direction match the values in the prototype
- [ ] The author approves the direction

## Verification

Serve the directory locally and check each moment in a browser at all four widths, with and without reduced motion. Look at screenshots critically, name the weakest part, improve it, and repeat at least twice.

## Commits

1. `docs: specify design direction`
2. `docs: add design direction and prototype`, after the author approves
