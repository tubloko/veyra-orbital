import { createHorizonRenderer, type HorizonRenderer } from './horizon-renderer';
import { horizonPresets, type HorizonPresetName } from './horizon-presets';
import type { RenderSize } from './render-resolution';

/*
 * Every still is drawn by one off-screen renderer and kept as an image URL per preset and
 * size. The renderer's WebGL context lives only while at least one still is near the viewport,
 * so stills share one context and hold none while they are far away.
 */
const imageUrls = new Map<string, Promise<string>>();
let sharedRenderer: HorizonRenderer | null = null;
let isWebGlUnavailable = false;
let nearbyStillCount = 0;

export function holdStillRenderer(): () => void {
  nearbyStillCount += 1;
  let isHeld = true;
  return () => {
    if (!isHeld) {
      return;
    }
    isHeld = false;
    nearbyStillCount -= 1;
    if (nearbyStillCount === 0) {
      sharedRenderer?.release();
      sharedRenderer = null;
    }
  };
}

function acquireRenderer(): HorizonRenderer | null {
  if (sharedRenderer === null && !isWebGlUnavailable) {
    sharedRenderer = createHorizonRenderer(document.createElement('canvas'), () => {});
    isWebGlUnavailable = sharedRenderer === null;
  }
  return sharedRenderer;
}

function drawStill(
  renderer: HorizonRenderer,
  presetName: HorizonPresetName,
  size: RenderSize,
): Promise<string> {
  const parameters = horizonPresets[presetName](size.width / size.height);
  if (!renderer.render(parameters, size)) {
    return Promise.reject(new Error('The horizon still could not be drawn: WebGL context lost.'));
  }
  return new Promise((resolve, reject) => {
    renderer.canvas.toBlob((blob) => {
      if (blob === null) {
        reject(new Error(`The horizon still "${presetName}" could not be encoded.`));
      } else {
        resolve(URL.createObjectURL(blob));
      }
    });
  });
}

/* Returns null when WebGL is unavailable, so the caller keeps the static fallback. */
export function renderHorizonStill(
  presetName: HorizonPresetName,
  size: RenderSize,
): Promise<string> | null {
  const key = `${presetName}:${size.width}x${size.height}:${size.octaveCount}`;
  const cached = imageUrls.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const renderer = acquireRenderer();
  if (renderer === null) {
    return null;
  }
  const imageUrl = drawStill(renderer, presetName, size);
  imageUrls.set(key, imageUrl);
  imageUrl.catch(() => imageUrls.delete(key));
  return imageUrl;
}
