import { chromium } from '@playwright/test';
import { assembleVideo } from './assemble';
import { readSourceLines, renderCodeView } from './code-view';
import { framesDirectory, viewport } from './config';
import { Pointer } from './motion';
import { Captions, installOverlayInContext } from './overlay';
import { Screencast } from './screencast';
import { startStageServer } from './stage-server';
import { sleep } from './sleep';
import { readThemeColors } from './theme';
import type { Scene } from './scene';
import { recordCode, recordRepository } from './walkthrough-evidence';
import { recordPhoneWidth, recordReducedMotion, recordReservation } from './walkthrough-flows';
import { recordHeroAndJourney, recordRestOfPage, recordStation } from './walkthrough-site';

/* The GPU is Metal through ANGLE, so WebGL renders as it does in Chrome on a Mac. */
const browserArguments = [
  '--use-angle=metal',
  '--ignore-gpu-blocklist',
  '--enable-gpu-rasterization',
];

export async function recordWalkthrough(siteUrl: string): Promise<void> {
  const browser = await chromium.launch({ channel: 'chromium', args: browserArguments });
  const stageServers: Array<{ close: () => Promise<void> }> = [];
  try {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 1,
      colorScheme: 'dark',
      bypassCSP: true,
    });
    // tsx compiles with esbuild's keepNames, which makes functions sent to the page call __name.
    await context.addInitScript('window.__name = (target) => target;');
    const page = await context.newPage();
    await page.goto(siteUrl);
    const colors = await readThemeColors(page);
    await page.goto(`${siteUrl}/reserve`);
    const lines = await readSourceLines();
    const stageServer = await startStageServer(siteUrl, renderCodeView(lines, colors), colors);
    stageServers.push(stageServer);

    await installOverlayInContext(context, colors);
    await page.setContent(`<body style="margin:0;background:${colors.night}"></body>`);
    await page.addStyleTag({ content: `html{background:${colors.night}}` });
    const scene: Scene = {
      page,
      captions: new Captions(page),
      pointer: new Pointer(page),
      siteUrl,
      stageUrl: stageServer.url,
      colors,
    };

    const screencast = new Screencast(page, framesDirectory);
    await screencast.start();
    await sleep(500);
    await recordHeroAndJourney(scene);
    await recordStation(scene);
    await recordRestOfPage(scene);
    await recordReservation(scene);
    await recordPhoneWidth(scene);
    await recordReducedMotion(scene);
    await recordCode(scene, lines);
    await recordRepository(scene);
    await scene.captions.clear();
    await sleep(500);
    const frameList = await screencast.stop(0.5);
    await assembleVideo(frameList);
  } finally {
    await Promise.all(stageServers.map((server) => server.close()));
    await browser.close();
  }
}
