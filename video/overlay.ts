import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { BrowserContext, Page } from '@playwright/test';
import { fontFiles, minimumCaptionMilliseconds, repositoryDirectory } from './config';
import { sleep } from './sleep';
import type { ThemeColors } from './theme';

type OverlayOptions = {
  colors: ThemeColors;
  displayFont: string;
  textFont: string;
  fade: number;
};

declare global {
  interface Window {
    videoOverlay?: {
      show: (text: string) => Promise<void>;
      hide: () => Promise<void>;
    };
  }
}

const fadeMilliseconds = 400;

/*
 * Runs in every page of the recording, GitHub included. It draws the captions and a cursor in a
 * shadow root, in the site's own typefaces and colours, so no page's styles reach it.
 */
function installOverlay({ colors, displayFont, textFont, fade }: OverlayOptions) {
  if (window !== window.top) {
    return;
  }

  function loadFont(family: string, base64: string) {
    const face = new FontFace(family, `url(data:font/woff2;base64,${base64})`, {
      weight: '100 900',
    });
    face.load().then(() => document.fonts.add(face));
  }
  loadFont('Video Display', displayFont);
  loadFont('Video Text', textFont);

  const host = document.createElement('div');
  host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none';
  const shadow = host.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent = `
    .caption {
      position: fixed;
      left: 0;
      bottom: 100px;
      box-sizing: border-box;
      max-width: 840px;
      padding: 8px 120px 8px 96px;
      background: linear-gradient(90deg, ${colors.night}ee 0%, ${colors.night}ee 78%, ${colors.night}00 100%);
      color: ${colors.bone};
      font: 300 38px/1.22 'Video Display', Georgia, serif;
      letter-spacing: -0.01em;
      text-wrap: balance;
      opacity: 0;
      transition: opacity ${fade}ms ease;
    }
    .caption::before {
      content: '';
      position: absolute;
      left: 72px;
      top: 14px;
      bottom: 14px;
      width: 2px;
      background: ${colors.amber};
    }
    .cursor {
      position: fixed;
      left: 0;
      top: 0;
      width: 26px;
      height: 26px;
      margin: -13px 0 0 -13px;
      box-sizing: border-box;
      border: 2px solid ${colors.bone};
      border-radius: 50%;
      opacity: 0;
      transition: background-color 120ms ease, transform 120ms ease;
    }
    .cursor[data-pressed='true'] {
      background: ${colors.amber}99;
      transform: scale(0.8);
    }
  `;
  const caption = document.createElement('p');
  caption.className = 'caption';
  caption.style.margin = '0';
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  shadow.append(style, caption, cursor);

  function mount() {
    if (document.documentElement) {
      document.documentElement.append(host);
      return true;
    }
    return false;
  }
  if (!mount()) {
    const observer = new MutationObserver(() => mount() && observer.disconnect());
    observer.observe(document, { childList: true });
  }

  const wait = (milliseconds: number) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds));

  window.addEventListener(
    'mousemove',
    (event) => {
      cursor.style.opacity = '0.85';
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    },
    true,
  );
  window.addEventListener('mousedown', () => (cursor.dataset.pressed = 'true'), true);
  window.addEventListener('mouseup', () => (cursor.dataset.pressed = 'false'), true);

  window.videoOverlay = {
    async show(text) {
      if (caption.style.opacity === '1') {
        caption.style.opacity = '0';
        await wait(fade);
      }
      caption.textContent = text;
      caption.style.opacity = '1';
    },
    async hide() {
      caption.style.opacity = '0';
      await wait(fade);
    },
  };
}

export async function installOverlayInContext(context: BrowserContext, colors: ThemeColors) {
  const readFont = async (file: string) =>
    (await readFile(path.join(repositoryDirectory, file))).toString('base64');
  const options: OverlayOptions = {
    colors,
    displayFont: await readFont(fontFiles.display),
    textFont: await readFont(fontFiles.text),
    fade: fadeMilliseconds,
  };
  await context.addInitScript(installOverlay, options);
}

/* Keeps every caption on screen for at least the minimum, whatever the script does next. */
export class Captions {
  private shownAt = 0;
  private lastText: string | null = null;

  constructor(private readonly page: Page) {}

  private async waitForMinimum() {
    const remaining = this.shownAt + minimumCaptionMilliseconds - Date.now();
    if (remaining > 0) {
      await sleep(remaining);
    }
  }

  async say(text: string) {
    await this.waitForMinimum();
    this.lastText = text;
    this.shownAt = Date.now();
    await this.page.evaluate((line) => window.videoOverlay?.show(line), text);
  }

  /* After a navigation the new document has no caption yet. */
  async restore() {
    if (this.lastText !== null) {
      await this.page.evaluate((line) => window.videoOverlay?.show(line), this.lastText);
    }
  }

  async clear() {
    await this.waitForMinimum();
    this.lastText = null;
    await this.page.evaluate(() => window.videoOverlay?.hide());
  }
}
