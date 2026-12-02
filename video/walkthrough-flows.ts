import type { Frame, Page } from '@playwright/test';
import { scrollSmoothly } from './motion';
import { sleep } from './sleep';
import type { Scene } from './scene';

/* Part 5: the reservation, with one validation error on the way. */
export async function recordReservation({ page, captions, pointer, siteUrl }: Scene) {
  await page.goto(`${siteUrl}/reserve`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { level: 1, name: 'When do you leave?' }).waitFor();
  await captions.restore();
  await captions.say('Choose a departure. Availability is read live from PostgreSQL.');
  await sleep(1500);
  await pointer.click(
    page.getByRole('group', { name: 'Departures' }).getByRole('radio', { disabled: false }).first(),
  );
  await sleep(1200);
  await pointer.click(page.getByRole('button', { name: 'Choose a cabin' }));

  await page.getByRole('heading', { level: 1, name: 'Which window?' }).waitFor();
  await sleep(1200);
  await pointer.click(page.getByRole('radio', { name: 'Nadir', disabled: false }));
  await sleep(1500);
  await pointer.click(page.getByRole('button', { name: 'Add your details' }));

  await page.getByRole('heading', { level: 1, name: 'Who is flying?' }).waitFor();
  await captions.say('Validated in the browser and on the server with one schema.');
  await pointer.click(page.getByRole('textbox', { name: 'Full name' }));
  await page.keyboard.type('Ada Lovelace', { delay: 55 });
  await pointer.click(page.getByRole('textbox', { name: 'Email' }));
  await page.keyboard.type('ada.example', { delay: 55 });
  const consent = page.getByRole('checkbox', { name: /I can give the training/ });
  await pointer.click(consent);
  await sleep(300);
  if (!(await consent.isChecked())) {
    await consent.check();
  }
  await sleep(600);
  await pointer.click(page.getByRole('button', { name: 'Hold my cabin' }));
  await sleep(3200);

  const email = page.getByRole('textbox', { name: 'Email' });
  await pointer.click(email);
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.type('ada@example.com', { delay: 55 });
  await sleep(600);
  await captions.say('Held in one transaction. A retry never takes a second cabin.');
  await pointer.click(page.getByRole('button', { name: 'Hold my cabin' }));
  await page.getByRole('heading', { level: 1, name: 'Sunrise 001 is yours.' }).waitFor();
  await sleep(4200);
}

async function findSiteFrame(page: Page, siteUrl: string): Promise<Frame> {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const frame = page.frames().find((candidate) => candidate.url().startsWith(siteUrl));
    if (frame !== undefined) {
      return frame;
    }
    await sleep(250);
  }
  throw new Error('The phone stage did not load the site.');
}

/* Part 6: the site at 375 pixels, inside a frame of that width. */
export async function recordPhoneWidth({ page, captions, siteUrl, stageUrl }: Scene) {
  await page.goto(`${stageUrl}/phone`, { waitUntil: 'domcontentloaded' });
  const frame = await findSiteFrame(page, siteUrl);
  await captions.say('Responsive from 375 to 1920 pixels.');
  await sleep(4500);
  await scrollSmoothly(frame, { target: { selector: '#journey', offset: 0 }, milliseconds: 2200 });
  await captions.say('The hero, the climb and the form all hold at phone width.');
  await scrollSmoothly(frame, {
    target: { selector: '#journey', offset: -1800 },
    milliseconds: 9000,
  });

  await frame.goto(`${siteUrl}/reserve`, { waitUntil: 'domcontentloaded' });
  await frame.getByRole('heading', { level: 1, name: 'When do you leave?' }).waitFor();
  await sleep(1200);
  await frame
    .getByRole('group', { name: 'Departures' })
    .getByRole('radio', { disabled: false })
    .first()
    .check();
  await sleep(3800);
}

/* Part 7: the same page with reduced motion. */
export async function recordReducedMotion({ page, captions, siteUrl }: Scene) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(siteUrl, { waitUntil: 'domcontentloaded' });
  await captions.restore();
  await captions.say('Every animation has a reduced-motion equivalent.');
  await sleep(3500);
  await scrollSmoothly(page, { target: { selector: '#journey', offset: 0 }, milliseconds: 2000 });
  await captions.say('The pinned climb becomes three stacked stages. Same content, no movement.');
  await scrollSmoothly(page, {
    target: { selector: '#journey', offset: -900 },
    milliseconds: 9000,
  });
  await sleep(1500);
}
