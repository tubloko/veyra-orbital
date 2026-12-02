import { heroSunriseStartMark } from '@/horizon/hero-sunrise';
import { readThemeDuration } from '@/theme/read-theme-token';

function waitForPageLoad(): Promise<void> {
  if (document.readyState === 'complete') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.addEventListener('load', () => resolve(), { once: true });
  });
}

function pageLoadedAt(): number {
  const [navigation] = performance.getEntriesByType('navigation');
  return navigation instanceof PerformanceNavigationTiming && navigation.loadEventEnd > 0
    ? navigation.loadEventEnd
    : performance.now();
}

function findSunriseStart(): number | null {
  const [start] = performance.getEntriesByName(heroSunriseStartMark, 'mark');
  return start?.startTime ?? null;
}

// The hero fills the first screen of the page, so below that it is not drawn.
function isHeroOffScreen(): boolean {
  return window.scrollY >= window.innerHeight;
}

/* Waits for the given time, or until the page scrolls the hero off screen. */
function waitWhileHeroIsOnScreen(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
      resolve();
    };
    const handleScroll = () => {
      if (isHeroOffScreen()) {
        finish();
      }
    };
    const timer = setTimeout(finish, milliseconds);
    window.addEventListener('scroll', handleScroll, { passive: true });
  });
}

/*
 * The hero's sunrise plays only with full motion, from the moment it marks its start, and it
 * matters only while the hero is on screen: after a link straight to a later section, or once
 * the visitor has scrolled past the hero, nothing waits for it. A hero on screen that has not
 * started by the time the page has loaded is assumed to start then; if it marks a later start
 * while this waits, the wait is extended.
 */
export async function waitForHeroSunrise(): Promise<void> {
  if (!document.documentElement.classList.contains('motion-full')) {
    return;
  }
  await waitForPageLoad();
  const loadedAt = pageLoadedAt();
  const duration = readThemeDuration('duration-sunrise');
  const sunriseEndsAt = () => Math.max(findSunriseStart() ?? 0, loadedAt) + duration;
  let remaining = sunriseEndsAt() - performance.now();
  while (remaining > 0 && !isHeroOffScreen()) {
    await waitWhileHeroIsOnScreen(remaining);
    remaining = sunriseEndsAt() - performance.now();
  }
}
