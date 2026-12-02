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

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/*
 * The hero's sunrise plays only with full motion, from the moment it marks its start. A hero that
 * has not started by the time the page has loaded is assumed to start then; if it marks a later
 * start while this waits, the wait is extended.
 */
export async function waitForHeroSunrise(): Promise<void> {
  if (!document.documentElement.classList.contains('motion-full')) {
    return;
  }
  await waitForPageLoad();
  const loadedAt = pageLoadedAt();
  const duration = readThemeDuration('duration-sunrise');
  const sunriseEndsAt = () => {
    const [start] = performance.getEntriesByName(heroSunriseStartMark, 'mark');
    return Math.max(start?.startTime ?? 0, loadedAt) + duration;
  };
  for (let remaining = sunriseEndsAt() - performance.now(); remaining > 0;) {
    await wait(remaining);
    remaining = sunriseEndsAt() - performance.now();
  }
}
