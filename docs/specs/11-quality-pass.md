# 11. Quality pass

## Goal

The whole site, not its parts, checked and fixed as a visitor and a reviewer will see it: on a phone, on a large screen, by keyboard, with reduced motion, and on a slow connection.

## In scope

Fixes found by the checks below, plus these known items:

- The roman Fraunces fallback misses Iowan Old Style on macOS because the local name is "Iowan Old Style Roman"; add that name and retune the size so the hero does not reflow
- A designed favicon and an Open Graph image in the brand's look, generated in code
- A not-found page in the brand's voice
- `robots.txt` and a sitemap

## Checks

| Area          | Check                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Layout        | Every page at 375, 768, 1024, 1440 and 1920 pixels: no overflow, no clipped or orphaned text, consistent spacing        |
| Motion        | The whole home page scrolled top to bottom and back, with and without reduced motion                                    |
| Keyboard      | Every page by keyboard alone, with visible focus and a sensible order                                                   |
| Accessibility | Axe or Lighthouse with no violations; heading outline and landmarks on every page                                       |
| Performance   | Lighthouse mobile on the production deployment: performance at least 90, accessibility 100, best practices 100, SEO 100 |
| Contexts      | At most one live WebGL context at any scroll position of the home page                                                  |
| Console       | No errors or warnings on any page in production, except third-party ones that cannot be fixed, listed with the reason   |

## Acceptance criteria

- [ ] Every check passes or each exception is listed with its reason
- [ ] `pnpm check` and `pnpm build` pass from a clean checkout

## Commits

One per fix, named after what it fixes.
