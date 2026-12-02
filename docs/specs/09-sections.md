# 09. Station rows, mission tiers, FAQ and footer

## Goal

The rest of the landing page between the interactive station and the end: what life aboard is like, what each mission tier offers, the honest answers a careful buyer wants, and a quiet ending.

## In scope

- The station rows section: "Your cabin", "The view", "The day"
- Mission tiers with the id `missions`
- FAQ
- Footer
- All of their copy, in `src/config/`

## Out of scope

- The interactive station (07), the journey including its return scene (08), and the reservation flow (10)

## Design

Layout, behaviour and copy rules come from `docs/design/direction.md`: section 7 for each block, section 8 for the voice. The tiers in `docs/design/prototype/index.html` are the visual reference for the tier rows. Use `SectionHeader`, `Reveal`, `Tally`, `DisclosureList`, the buttons and links from task 03, and `HorizonStill` with the station-row presets from task 04.

**Station rows.** Three full-width rows as the direction describes. "The day" covers The Table, The Cupola and the tethered walk. "The view" must not use the daylight Cupola still: lit clouds look procedural and break the warm "one line of light" look. Redefine the `stationRowView` preset as a 16:9 reframing of the station backdrop view, with grazing light on the limb and the sun outside the frame, and keep it visibly different from "Your cabin". The preset name and the `HorizonStill` interface stay as they are; the round Cupola window in the station keeps its daylight view.

**Tiers.** Resident, Walker and Charter with the numerals, summaries and prices from the direction, one open at a time, Walker open by default as in the prototype. The open row's action links to `/reserve`. Prices are "from" prices and nothing can be bought here.

**FAQ.** Six to eight questions a buyer would really ask, with short, concrete answers in the brand voice. Cover at least: training and medical requirements, what happens if a launch is delayed, what is included in the price, staying in touch with Earth, what to bring, and minimum age. Invent no regulators, partners, certifications, awards or statistics; where a real-world fact is needed, keep it general and plausible for a fictional company.

**Footer.** One hairline, the wordmark, "Sunrise 112, then home.", and legal links in `bone-muted`. The legal links go to `#` placeholders marked as such for assistive technology, because no legal pages exist.

**Order on the home page.** Hero, journey (08), interactive station (07), station rows, tiers, FAQ, footer. Add only this task's blocks; leave visible gaps for the others to fill.

## Acceptance criteria

- [ ] Matches the direction and the prototype's tier rows at 375, 768, 1440 and 1920 pixels, with and without reduced motion
- [ ] Every disclosure works by keyboard and announces its state; heading levels form a correct outline on the whole page
- [ ] Copy follows the voice rules and contains no invented claims
- [ ] Stills create no WebGL context of their own and cause no layout shift
- [ ] No console errors or hydration warnings; `pnpm check` and `pnpm build` pass from a clean checkout

## Verification

Check in a real browser at the four widths, by keyboard and with a screen reader tree, and with reduced motion.

## Commits

1. `feat(sections): describe life aboard`
2. `feat(sections): present the mission tiers`
3. `feat(sections): answer common questions`
4. `feat(sections): add the footer`
