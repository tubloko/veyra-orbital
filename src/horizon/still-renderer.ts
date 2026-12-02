import { createHorizonRenderer } from './horizon-renderer';
import { horizonPresets, type HorizonPresetName } from './horizon-presets';
import type { RenderSize } from './render-resolution';

type StillRequest = {
  presetName: HorizonPresetName;
  size: RenderSize;
  resolve: (imageUrl: string | null) => void;
  reject: (error: unknown) => void;
};

/*
 * Every still is drawn by one off-screen renderer and kept as an image URL per preset and
 * size. Requests made in the same task are drawn together, and the renderer's WebGL context is
 * released as soon as none is waiting, so stills hold no context while nothing is drawn.
 */
const imageUrls = new Map<string, Promise<string | null>>();
const waitingRequests: StillRequest[] = [];
let isDrawScheduled = false;
let isWebGlUnavailable = false;

function encodeImage(canvas: HTMLCanvasElement, request: StillRequest) {
  canvas.toBlob((blob) => {
    if (blob === null) {
      request.reject(new Error(`The horizon still "${request.presetName}" could not be encoded.`));
    } else {
      request.resolve(URL.createObjectURL(blob));
    }
  });
}

function drawWaitingStills() {
  isDrawScheduled = false;
  const requests = waitingRequests.splice(0);
  try {
    const renderer = isWebGlUnavailable
      ? null
      : createHorizonRenderer(document.createElement('canvas'), () => {});
    isWebGlUnavailable = renderer === null;
    for (const request of requests) {
      if (renderer === null) {
        request.resolve(null);
        continue;
      }
      const { width, height } = request.size;
      if (!renderer.render(horizonPresets[request.presetName](width / height), request.size)) {
        request.reject(new Error('The horizon still could not be drawn: WebGL context lost.'));
        continue;
      }
      encodeImage(renderer.canvas, request);
    }
    renderer?.release();
  } catch (error) {
    for (const request of requests) {
      request.reject(error);
    }
  }
}

/* Resolves to null when WebGL is unavailable, so the caller keeps the static fallback. */
export function renderHorizonStill(
  presetName: HorizonPresetName,
  size: RenderSize,
): Promise<string | null> {
  const key = `${presetName}:${size.width}x${size.height}:${size.octaveCount}`;
  const cached = imageUrls.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const imageUrl = new Promise<string | null>((resolve, reject) => {
    waitingRequests.push({ presetName, size, resolve, reject });
  });
  imageUrls.set(key, imageUrl);
  imageUrl.catch(() => imageUrls.delete(key));
  if (!isDrawScheduled) {
    isDrawScheduled = true;
    setTimeout(drawWaitingStills);
  }
  return imageUrl;
}
