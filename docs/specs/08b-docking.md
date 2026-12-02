# 08b. Docking approach

## Goal

The journey's fourth scene from the direction: after the first sunrise, the visitor approaches the station before it becomes interactive. It connects the journey to the centrepiece instead of cutting from one to the other.

## In scope

- A scroll-linked approach inside the interactive station section from task 07

## Out of scope

- A separate pinned scene or a second WebGL canvas; the page keeps at most one live context
- Changes to the journey's scenes 1 to 3 or the return

## Design

Direction section 7, "Journey", scene 4: the station enters small against the line and grows, and the altitude numeral is replaced by the distance to the station.

**Where.** In the station section, using its existing canvas. While the section scrolls from entering the viewport to filling it, the camera moves from far away to the direction's default framing, scrubbed by scroll with no smoothing. A distance numeral in the journey's numeral style counts down from 2 kilometres to 0 metres beside the section title and then hides. Interaction begins when the approach ends; the idle drift starts after that.

**Reduced motion.** No approach and no numeral: the station appears at its default framing, as now.

**Cost.** Rendering happens only while the scroll position changes during the approach. No new dependency.

## Acceptance criteria

- [ ] Scrolling from the journey into the station shows the approach at 375, 768, 1440 and 1920 pixels, forwards and backwards, with no jump at either end
- [ ] At most one live WebGL context at any scroll position of the page
- [ ] The approach stays under 33 ms per frame at 375 px with 4× CPU throttling
- [ ] With reduced motion and with WebGL unavailable, the section is unchanged from task 07
- [ ] The numeral is hidden from assistive technology; the section's accessible content is unchanged
- [ ] `pnpm check` and `pnpm build` pass from a clean checkout

## Commits

1. `feat(station): approach the station on scroll`
