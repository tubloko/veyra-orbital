import type { Page } from '@playwright/test';

export type ThemeColors = Awaited<ReturnType<typeof readThemeColors>>;

/* The colours come from the running site's own custom properties, so the video follows the theme. */
export function readThemeColors(page: Page) {
  return page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    const read = (name: string) => style.getPropertyValue(`--color-${name}`).trim();
    return {
      night: read('night'),
      nightRaised: read('night-raised'),
      hairline: read('hairline'),
      bone: read('bone'),
      boneMuted: read('bone-muted'),
      boneFaint: read('bone-faint'),
      amber: read('amber'),
      amberBright: read('amber-bright'),
    };
  });
}
