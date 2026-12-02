'use client';

import { useEffect, useRef, useState } from 'react';
import { HorizonFallback } from './horizon-fallback';
import type { HorizonPresetName } from './horizon-presets';
import { chooseRenderSizeForDisplay } from './render-resolution';
import { requestHorizonStill, type StillImage } from './still-renderer';

type HorizonStillProps = {
  preset: HorizonPresetName;
  alt?: string;
  className?: string;
};

const drawnWithinOneViewport = { rootMargin: '100% 0px' };

/*
 * Fills its box, so the caller sets the size or aspect ratio and nothing shifts when the image
 * arrives. The static fallback shows until then, and for good when WebGL is unavailable.
 */
export function HorizonStill({ preset, alt, className }: HorizonStillProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (container === null) {
      return;
    }
    let isNearViewport = false;
    let requestedSizeKey = '';
    let pendingStill: StillImage | null = null;
    let shownStill: StillImage | null = null;
    let frameRequest = 0;

    function show(still: StillImage, url: string | null) {
      if (pendingStill !== still) {
        return;
      }
      pendingStill = null;
      if (url === null) {
        still.release();
        return;
      }
      shownStill?.release();
      shownStill = still;
      setImageUrl(url);
    }

    function fail(still: StillImage, error: unknown) {
      if (pendingStill === still) {
        pendingStill = null;
        requestedSizeKey = '';
      }
      still.release();
      reportError(error);
    }

    function requestImage() {
      frameRequest = 0;
      if (!isNearViewport || container === null || container.clientWidth === 0) {
        return;
      }
      const size = chooseRenderSizeForDisplay(container.clientWidth, container.clientHeight);
      const sizeKey = `${size.width}x${size.height}:${size.octaveCount}`;
      if (sizeKey === requestedSizeKey) {
        return;
      }
      requestedSizeKey = sizeKey;
      pendingStill?.release();
      const still = requestHorizonStill(preset, size);
      pendingStill = still;
      still.imageUrl.then(
        (url) => show(still, url),
        (error: unknown) => fail(still, error),
      );
    }

    function scheduleImage() {
      if (frameRequest === 0) {
        frameRequest = requestAnimationFrame(requestImage);
      }
    }

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isNearViewport = entry?.isIntersecting ?? false;
      scheduleImage();
    }, drawnWithinOneViewport);
    const resizeObserver = new ResizeObserver(scheduleImage);
    intersectionObserver.observe(container);
    resizeObserver.observe(container);

    return () => {
      pendingStill?.release();
      pendingStill = null;
      shownStill?.release();
      shownStill = null;
      cancelAnimationFrame(frameRequest);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, [preset]);

  return (
    <div
      ref={containerRef}
      role={alt === undefined ? undefined : 'img'}
      aria-label={alt}
      aria-hidden={alt === undefined ? true : undefined}
      className={`relative overflow-hidden ${className ?? ''}`}
    >
      <HorizonFallback />
      {imageUrl === null ? null : (
        // eslint-disable-next-line @next/next/no-img-element -- a generated blob URL, which next/image cannot optimise
        <img src={imageUrl} alt="" className="absolute inset-0 size-full object-cover" />
      )}
    </div>
  );
}
