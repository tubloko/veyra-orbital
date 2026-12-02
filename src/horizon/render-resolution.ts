type PixelRatioInput = {
  devicePixelRatio: number;
  viewportWidth: number;
};

type RenderSizeInput = PixelRatioInput & {
  displayWidth: number;
  displayHeight: number;
};

export type RenderSize = {
  width: number;
  height: number;
  octaveCount: number;
};

const compactViewportWidth = 768;
const compactOctaveCount = 4;
const fullOctaveCount = 5;

export function isCompactViewport(viewportWidth: number): boolean {
  return viewportWidth < compactViewportWidth;
}

export function choosePixelRatio({ devicePixelRatio, viewportWidth }: PixelRatioInput): number {
  return Math.min(devicePixelRatio, isCompactViewport(viewportWidth) ? 1.5 : 2);
}

function chooseRenderSize({
  displayWidth,
  displayHeight,
  devicePixelRatio,
  viewportWidth,
}: RenderSizeInput): RenderSize {
  const pixelRatio = choosePixelRatio({ devicePixelRatio, viewportWidth });
  return {
    width: Math.max(1, Math.round(displayWidth * pixelRatio)),
    height: Math.max(1, Math.round(displayHeight * pixelRatio)),
    octaveCount: isCompactViewport(viewportWidth) ? compactOctaveCount : fullOctaveCount,
  };
}

export function chooseRenderSizeForDisplay(
  displayWidth: number,
  displayHeight: number,
): RenderSize {
  return chooseRenderSize({
    displayWidth,
    displayHeight,
    devicePixelRatio: window.devicePixelRatio,
    viewportWidth: window.innerWidth,
  });
}
