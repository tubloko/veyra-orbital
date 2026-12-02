import { viewport } from './config';
import { scrollSmoothly } from './motion';
import { sleep } from './sleep';
import type { Scene } from './scene';

/* Parts 1 and 2: the sunrise from a cold load, then the climb scrubbed by scroll. */
export async function recordHeroAndJourney({ page, captions, siteUrl }: Scene) {
  await page.goto(siteUrl, { waitUntil: 'commit' });
  await sleep(900);
  await captions.say('One week. 112 sunrises. A live WebGL shader, no images.');
  await sleep(5000);
  await captions.say('Seven nights, 420 kilometres up. The sun rises every ninety minutes.');
  await sleep(2600);

  await captions.say('The climb is scrubbed by scroll.');
  await scrollSmoothly(page, { target: { selector: '#journey', offset: 0 }, milliseconds: 2200 });
  const journeyHeight = await page
    .locator('#journey')
    .evaluate((section) => section.getBoundingClientRect().height);
  const pinnedTravel = journeyHeight - viewport.height;
  const scrub = scrollSmoothly(page, {
    target: { selector: '#journey', offset: -pinnedTravel },
    milliseconds: 27000,
  });
  await sleep(9000);
  await captions.say('One live WebGL context on the whole page.');
  await sleep(9000);
  await captions.say('From launch to orbit, the horizon bends as you climb.');
  await scrub;
}

/* Part 3: the docking approach and the interactive station. */
export async function recordStation({ page, captions, pointer }: Scene) {
  await captions.say('The station arrives as the distance counts down.');
  await scrollSmoothly(page, {
    target: { selector: '#station ul', offset: 300 },
    milliseconds: 11000,
  });
  await page.locator('#station [data-shown="true"] canvas').waitFor({ timeout: 30000 });
  await sleep(1200);

  await captions.say('A procedural 3D station. Drag to turn it.');
  await pointer.moveTo({ x: 1150, y: 520 });
  await pointer.drag({ x: 650, y: 560 }, 1800);
  await sleep(600);
  await pointer.moveTo({ x: 1000, y: 520 }, 500);
  await pointer.drag({ x: 1350, y: 480 }, 1500);
  await sleep(800);

  await captions.say('Choosing a cabin shows its window.');
  await pointer.click(page.getByRole('button', { name: /^Prograde/ }));
  await sleep(3800);
  await pointer.click(page.getByRole('button', { name: /^Nadir/ }));
  await sleep(3800);
}

/* Part 4: station rows, tiers, questions, the return and the footer. */
export async function recordRestOfPage({ page, captions, pointer }: Scene) {
  await captions.say('Quiet copy, set in two typefaces.');
  await scrollSmoothly(page, {
    target: { selector: '#missions', offset: 120 },
    milliseconds: 15000,
  });

  await captions.say('Three tiers. Time is counted in sunrises.');
  await sleep(1500);
  await pointer.click(page.getByRole('button', { name: /Charter/ }));
  await sleep(4500);

  await scrollSmoothly(page, {
    target: { selector: 'section[aria-label="Questions"]', offset: 80 },
    milliseconds: 4500,
  });
  await captions.say('Eight careful questions, answered in plain sentences.');
  await pointer.click(page.getByRole('button', { name: /Do I need to be an astronaut/ }));
  await sleep(3500);

  await scrollSmoothly(page, {
    target: { selector: 'section[aria-labelledby="return-title"]', offset: 0 },
    milliseconds: 4000,
  });
  await captions.say('The return is scrubbed by scroll too.');
  await scrollSmoothly(page, {
    target: { selector: 'section[aria-labelledby="return-title"]', offset: -viewport.height },
    milliseconds: 8000,
  });
  await captions.say('One shader draws every horizon on the site.');
  await scrollSmoothly(page, { target: 999999, milliseconds: 4000 });
  await sleep(2500);
}
