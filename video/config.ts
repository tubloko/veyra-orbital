import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const videoDirectory = path.dirname(fileURLToPath(import.meta.url));
export const repositoryDirectory = path.dirname(videoDirectory);
export const outputDirectory = path.join(videoDirectory, 'output');
export const framesDirectory = path.join(outputDirectory, 'frames');
export const outputFile = path.join(outputDirectory, 'veyra-orbital-walkthrough.mp4');

export const viewport = { width: 1920, height: 1080 } as const;
export const frameRate = 30;

export const minimumCaptionMilliseconds = 3300;

export const repositoryUrl = 'https://github.com/tubloko/veyra-orbital';

export const fontFiles = {
  display: 'node_modules/@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2',
  text: 'node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2',
} as const;

export const storeReservationFile = 'src/reservations/store-reservation.ts';
