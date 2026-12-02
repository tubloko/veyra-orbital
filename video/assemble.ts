import { spawn } from 'node:child_process';
import { frameRate, outputFile, viewport } from './config';

export function assembleVideo(frameListFile: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      'ffmpeg',
      [
        '-y',
        '-loglevel',
        'error',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        frameListFile,
        '-vf',
        `fps=${frameRate},scale=${viewport.width}:${viewport.height}:flags=lanczos,format=yuv420p`,
        '-c:v',
        'libx264',
        '-preset',
        'slow',
        '-crf',
        '19',
        '-movflags',
        '+faststart',
        '-an',
        outputFile,
      ],
      { stdio: ['ignore', 'inherit', 'inherit'] },
    );
    child.on('error', reject);
    child.on('exit', (code) =>
      code === 0 ? resolve() : reject(new Error(`ffmpeg exited with ${code}.`)),
    );
  });
}
