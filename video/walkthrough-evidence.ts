import { repositoryUrl } from './config';
import { findLineRange } from './code-view';
import { scrollSmoothly } from './motion';
import { sleep } from './sleep';
import type { Scene } from './scene';

/* Part 8: the reservation transaction, highlighted step by step. */
export async function recordCode({ page, captions, stageUrl }: Scene, lines: string[]) {
  await page.goto(`${stageUrl}/code`, { waitUntil: 'domcontentloaded' });
  const start = findLineRange(
    lines,
    'export async function storeReservation',
    'database: Database',
  );
  await page.evaluate((line) => window.codeView?.overview(line), start.first);
  await captions.say('The last cabin cannot be sold twice.');
  await sleep(1500);

  const steps = [
    {
      range: findLineRange(lines, 'return await database.transaction', 'transaction_timeout'),
      caption: 'One transaction, with its time limits enforced by PostgreSQL.',
    },
    {
      range: findLineRange(lines, '.insert(reservationsTable)', '.returning();'),
      caption: 'One submission id, one reservation. A retry is safe.',
    },
    {
      range: findLineRange(lines, '.update(missionCabinsTable)', '.returning({ missionId'),
      caption: 'A conditional update takes the unit only while one is left.',
    },
    {
      range: findLineRange(lines, 'if (takenUnits.length === 0)', 'transaction.rollback();'),
      caption: 'None left: the whole transaction rolls back.',
    },
  ];
  for (const { range, caption } of steps) {
    await page.evaluate(({ first, last }) => window.codeView?.highlight(first, last), range);
    await captions.say(caption);
    await sleep(4300);
  }
  await sleep(1000);
}

async function showRepositoryPage(scene: Scene, address: string, caption: string) {
  const { page, captions, colors } = scene;
  await page.goto(address, { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.addStyleTag({
    content: `html{overflow:hidden!important;height:860px!important;background:${colors.night}!important}body{height:860px!important;overflow-y:auto!important}`,
  });
  await captions.restore();
  await captions.say(caption);
}

/* Part 9: the commit history and AI_NOTES.md, read only. */
export async function recordRepository(scene: Scene) {
  const { page } = scene;
  await showRepositoryPage(
    scene,
    `${repositoryUrl}/commits/main`,
    'Built with Claude Code: spec, independent implementer, independent reviewer.',
  );
  await scrollSmoothly(page, { target: 1100, milliseconds: 8000, scroller: 'body' });
  await showRepositoryPage(
    scene,
    `${repositoryUrl}/blob/main/AI_NOTES.md`,
    'AI_NOTES.md records each time Claude got something wrong.',
  );
  await scrollSmoothly(page, { target: 700, milliseconds: 8000, scroller: 'body' });
  await sleep(1500);
}
