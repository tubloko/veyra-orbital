import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { CDPSession, Page } from '@playwright/test';
import { frameRate } from './config';

type Frame = { file: string; seconds: number };

/*
 * Frames come from the browser's own compositor through the DevTools screencast, each with the
 * time it was drawn, so the video keeps the real timing of the motion whatever the recording
 * speed: ffmpeg later resamples them to a constant frame rate.
 */
export class Screencast {
  private session: CDPSession | null = null;
  private readonly frames: Frame[] = [];
  private pendingWrites: Promise<void>[] = [];

  constructor(
    private readonly page: Page,
    private readonly directory: string,
  ) {}

  async start() {
    await rm(this.directory, { recursive: true, force: true });
    await mkdir(this.directory, { recursive: true });
    const session = await this.page.context().newCDPSession(this.page);
    this.session = session;
    session.on('Page.screencastFrame', (frame) => {
      const file = path.join(
        this.directory,
        `frame-${String(this.frames.length).padStart(6, '0')}.jpg`,
      );
      this.frames.push({ file, seconds: frame.metadata.timestamp ?? 0 });
      this.pendingWrites.push(writeFile(file, Buffer.from(frame.data, 'base64')));
      void session.send('Page.screencastFrameAck', { sessionId: frame.sessionId });
    });
    await session.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
  }

  async stop(tailSeconds: number): Promise<string> {
    await this.session?.send('Page.stopScreencast');
    await Promise.all(this.pendingWrites);
    const listFile = path.join(this.directory, 'frames.txt');
    const lines = this.frames.map((frame, index) => {
      const next = this.frames[index + 1];
      const duration = next === undefined ? tailSeconds : Math.max(next.seconds - frame.seconds, 0);
      return `file '${path.basename(frame.file)}'\nduration ${duration.toFixed(5)}`;
    });
    const last = this.frames.at(-1);
    if (last !== undefined) {
      lines.push(`file '${path.basename(last.file)}'`);
    }
    await writeFile(listFile, `${lines.join('\n')}\n`);
    process.stdout.write(
      `Captured ${this.frames.length} frames, resampled to ${frameRate} frames per second.\n`,
    );
    return listFile;
  }
}
