import type { Frame, Locator, Page } from '@playwright/test';
import { sleep } from './sleep';

type ScrollTarget = number | { selector: string; offset: number };

type ScrollOptions = {
  target: ScrollTarget;
  milliseconds: number;
  scroller?: string;
};

/*
 * Scrolls from inside the page, one position per animation frame, along a sine ease, so the
 * motion is smooth and tied to the display rather than to the script's timing.
 */
export function scrollSmoothly(frame: Page | Frame, options: ScrollOptions): Promise<void> {
  return frame.evaluate(
    ({ target, milliseconds, scroller }) =>
      new Promise<void>((resolve) => {
        const element =
          scroller === undefined ? document.scrollingElement : document.querySelector(scroller);
        if (element === null) {
          resolve();
          return;
        }
        const from = element.scrollTop;
        const to =
          typeof target === 'number'
            ? target
            : (document.querySelector(target.selector)?.getBoundingClientRect().top ?? 0) +
              from -
              target.offset;
        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min(1, (now - start) / milliseconds);
          // The site's smooth scrolling would blur each step, so every position is set outright.
          element.scrollTo({
            top: from + (to - from) * (0.5 - Math.cos(Math.PI * progress) / 2),
            behavior: 'instant',
          });
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(step);
      }),
    options,
  );
}

type Point = { x: number; y: number };

export async function moveMouse(page: Page, from: Point, to: Point, milliseconds: number) {
  const steps = Math.max(8, Math.round(milliseconds / 16));
  for (let step = 1; step <= steps; step += 1) {
    const progress = step / steps;
    const eased = 0.5 - Math.cos(Math.PI * progress) / 2;
    await page.mouse.move(from.x + (to.x - from.x) * eased, from.y + (to.y - from.y) * eased);
    await sleep(milliseconds / steps);
  }
}

export class Pointer {
  private position: Point = { x: 960, y: 540 };

  constructor(private readonly page: Page) {}

  async moveTo(point: Point, milliseconds = 700) {
    await moveMouse(this.page, this.position, point, milliseconds);
    this.position = point;
  }

  async click(locator: Locator) {
    const top = await locator.evaluate((element) => element.getBoundingClientRect().top);
    if (top < 160 || top > 800) {
      const scrolled = await this.page.evaluate(() => window.scrollY);
      await scrollSmoothly(this.page, { target: scrolled + top - 420, milliseconds: 900 });
    }
    const box = await locator.boundingBox();
    if (box === null) {
      throw new Error('The element to click has no box.');
    }
    await this.moveTo({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
    await sleep(180);
    await this.page.mouse.down();
    await sleep(90);
    await this.page.mouse.up();
  }

  async drag(to: Point, milliseconds: number) {
    await this.page.mouse.down();
    await sleep(120);
    await this.moveTo(to, milliseconds);
    await this.page.mouse.up();
  }
}
