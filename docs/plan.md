# Project plan

Status: approved on 2 December 2026.

## Goal

A launch website for VEYRA ORBITAL that makes a wealthy, design-conscious traveller want to book within ten seconds, and a reservation flow that stores real submissions.

Feature-complete by the evening of 3 December 2026. Submitted on 4 December 2026.

## Concept

**112 sunrises.** The station circles the Earth about 16 times a day, so a guest sees roughly 112 sunrises in a week. The idea connects the hero, the scroll journey and the copy.

## Scope

**Landing page**

- Hero that makes an impression within three seconds
- Scroll-driven journey: launch, orbit, station, return
- Station section: cabins, views, experiences
- Interactive centrepiece: a 3D station the visitor can rotate; selecting a module opens a cabin, and the choice carries into the reservation
- Three mission tiers without checkout, FAQ, footer

**Reservation flow**

- Steps: mission date, cabin, guest details, confirmation
- Validation plus loading, error and success states
- Submissions stored through our own API

**Quality**

- Responsive from 375 to 1920 pixels, fast on mobile, respects reduced motion
- Publicly deployed

## Proposed stack

| Concern              | Choice                                       |
| -------------------- | -------------------------------------------- |
| Application and API  | Next.js on the Node.js runtime, TypeScript   |
| Styling              | Tailwind CSS with one shared theme           |
| Accessible behaviour | Radix UI primitives                          |
| 3D                   | Three.js, React Three Fiber, drei            |
| Scroll and motion    | GSAP with ScrollTrigger                      |
| Forms and validation | React Hook Form, Zod                         |
| Database             | PostgreSQL on Neon, Drizzle ORM              |
| Tests                | Vitest, one Playwright test of the main path |
| Delivery             | GitHub Actions, Vercel                       |

## Tasks

Each task gets its own spec and one or more commits.

| #   | Task                                                                                       | Depends on |
| --- | ------------------------------------------------------------------------------------------ | ---------- |
| 01  | Scaffold the application, linting, formatting, tests and continuous integration            | -          |
| 02  | Design direction: visual language, type, colour, motion and key screens, approved visually | 01         |
| 03  | Shared theme and interface components                                                      | 02         |
| 04  | Hero and first deployment                                                                  | 03         |
| 05  | Database schema, seed data and missions endpoint                                           | 01         |
| 06  | Reservation endpoint, test first                                                           | 05         |
| 07  | Interactive station                                                                        | 03         |
| 08  | Scroll-driven journey                                                                      | 04, 07     |
| 09  | Station section, mission tiers, FAQ and footer                                             | 03         |
| 10  | Reservation flow                                                                           | 03, 06     |
| 11  | Responsive, reduced-motion, accessibility and performance pass                             | 04, 07-10  |
| 12  | Main-path browser test, README, final notes and release check                              | 11         |

## If time runs short

Reduce station detail first, then transitions between journey scenes. The reservation flow, mobile layout and reduced-motion support are not cut.
