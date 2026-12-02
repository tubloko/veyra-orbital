import { isCompactViewport } from '@/horizon/render-resolution';

export type StationQuality = 'full' | 'reduced';

export type FrameWatch = {
  previousFrameAt: number | null;
  measuredFrameCount: number;
  hasSlowFrame: boolean;
};

const slowFrameMilliseconds = 24;
// The first frames compile shaders and upload textures once, so they say nothing about the device.
const warmUpFrameCount = 2;

export function startFrameWatch(): FrameWatch {
  return { previousFrameAt: null, measuredFrameCount: 0, hasSlowFrame: false };
}

/* Record each frame of an animation; the time since the previous one is that frame's length. */
export function recordAnimatedFrame(watch: FrameWatch, frameAt: number): FrameWatch {
  if (watch.previousFrameAt === null) {
    return { ...watch, previousFrameAt: frameAt };
  }
  const measuredFrameCount = watch.measuredFrameCount + 1;
  const isSlow =
    measuredFrameCount > warmUpFrameCount &&
    frameAt - watch.previousFrameAt > slowFrameMilliseconds;
  return {
    previousFrameAt: frameAt,
    measuredFrameCount,
    hasSlowFrame: watch.hasSlowFrame || isSlow,
  };
}

/* When nothing animates, the wait until the next animation is not a frame. */
export function pauseFrameWatch(watch: FrameWatch): FrameWatch {
  return { ...watch, previousFrameAt: null };
}

export function chooseStationQuality({
  viewportWidth,
  hasSlowFrame,
}: {
  viewportWidth: number;
  hasSlowFrame: boolean;
}): StationQuality {
  return isCompactViewport(viewportWidth) || hasSlowFrame ? 'reduced' : 'full';
}
