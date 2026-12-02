import { createHorizonRenderer, type HorizonRenderer } from './horizon-renderer';
import { horizonPresets, type HorizonPresetName } from './horizon-presets';
import type { RenderSize } from './render-resolution';

type StillRequest = {
  presetName: HorizonPresetName;
  size: RenderSize;
  resolve: (imageUrl: string | null) => void;
  reject: (error: unknown) => void;
};

type StillEntry = {
  imageUrl: Promise<string | null>;
  userCount: number;
};

export type StillImage = {
  imageUrl: Promise<string | null>;
  release: () => void;
};

/*
 * Every still is drawn by one off-screen renderer and kept as an image URL per preset and
 * size while a still uses it. Requests made in the same task are drawn together, and the
 * renderer's WebGL context is released once a whole frame passes with none waiting, so nearby
 * batches share it. If the context is lost mid-way, the waiting stills are drawn when the
 * browser restores it.
 */
const stills = new Map<string, StillEntry>();
const waitingRequests: StillRequest[] = [];
let renderer: HorizonRenderer | null = null;
let isDrawScheduled = false;
let isWebGlUnavailable = false;
let releaseFrame = 0;

const stillImageType = 'image/webp';
const stillImageQuality = 0.92;

// Browsers that cannot encode WebP return a PNG instead.
function encodeImage(canvas: HTMLCanvasElement, request: StillRequest) {
  canvas.toBlob(
    (blob) => {
      if (blob === null) {
        request.reject(
          new Error(`The horizon still "${request.presetName}" could not be encoded.`),
        );
      } else {
        request.resolve(URL.createObjectURL(blob));
      }
    },
    stillImageType,
    stillImageQuality,
  );
}

function releaseRenderer() {
  cancelAnimationFrame(releaseFrame);
  renderer?.release();
  renderer = null;
}

function releaseRendererAfterIdleFrame() {
  cancelAnimationFrame(releaseFrame);
  releaseFrame = requestAnimationFrame(() => {
    releaseFrame = requestAnimationFrame(releaseRenderer);
  });
}

function drawWaitingStills() {
  isDrawScheduled = false;
  try {
    if (renderer === null && !isWebGlUnavailable) {
      renderer = createHorizonRenderer(document.createElement('canvas'), {
        onContextRestored: drawWaitingStills,
      });
      isWebGlUnavailable = renderer === null;
    }
    for (let request = waitingRequests[0]; request !== undefined; request = waitingRequests[0]) {
      const { width, height } = request.size;
      if (renderer === null) {
        request.resolve(null);
      } else if (
        renderer.render(horizonPresets[request.presetName](width / height), request.size)
      ) {
        encodeImage(renderer.canvas, request);
      } else {
        return;
      }
      waitingRequests.shift();
    }
    releaseRendererAfterIdleFrame();
  } catch (error) {
    releaseRenderer();
    for (const request of waitingRequests.splice(0)) {
      request.reject(error);
    }
  }
}

function queueStill(presetName: HorizonPresetName, size: RenderSize): Promise<string | null> {
  const imageUrl = new Promise<string | null>((resolve, reject) => {
    waitingRequests.push({ presetName, size, resolve, reject });
  });
  cancelAnimationFrame(releaseFrame);
  if (!isDrawScheduled) {
    isDrawScheduled = true;
    setTimeout(drawWaitingStills);
  }
  return imageUrl;
}

function forgetStill(key: string, entry: StillEntry) {
  if (stills.get(key) === entry) {
    stills.delete(key);
  }
}

/*
 * The image URL resolves to null when WebGL is unavailable, so the caller keeps the static
 * fallback. Release the still once it is no longer shown; the last release frees the image.
 */
export function requestHorizonStill(presetName: HorizonPresetName, size: RenderSize): StillImage {
  const key = `${presetName}:${size.width}x${size.height}:${size.octaveCount}`;
  let entry = stills.get(key);
  if (entry === undefined) {
    const newEntry: StillEntry = { imageUrl: queueStill(presetName, size), userCount: 0 };
    newEntry.imageUrl.catch(() => forgetStill(key, newEntry));
    stills.set(key, newEntry);
    entry = newEntry;
  }
  const usedEntry = entry;
  usedEntry.userCount += 1;
  let isReleased = false;

  function release() {
    if (isReleased) {
      return;
    }
    isReleased = true;
    usedEntry.userCount -= 1;
    if (usedEntry.userCount === 0) {
      forgetStill(key, usedEntry);
      usedEntry.imageUrl.then(
        (url) => url !== null && URL.revokeObjectURL(url),
        () => {},
      );
    }
  }

  return { imageUrl: usedEntry.imageUrl, release };
}
