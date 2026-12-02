'use client';

import { useEffect, useRef, useState } from 'react';
import { HorizonFallback } from './horizon-fallback';
import type { HorizonPresetName } from './horizon-presets';
import { chooseRenderSizeForDisplay } from './render-resolution';
import { holdStillRenderer, renderHorizonStill } from './still-renderer';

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
    let letGoOfRenderer: (() => void) | null = null;
    let isCurrent = true;
    let frameRequest = 0;

    function requestImage() {
      frameRequest = 0;
      if (letGoOfRenderer === null || container === null || container.clientWidth === 0) {
        return;
      }
      const size = chooseRenderSizeForDisplay(container.clientWidth, container.clientHeight);
      renderHorizonStill(preset, size)?.then(
        (url) => {
          if (isCurrent) {
            setImageUrl(url);
          }
        },
        (error: unknown) => {
          throw error;
        },
      );
    }

    function scheduleImage() {
      if (frameRequest === 0) {
        frameRequest = requestAnimationFrame(requestImage);
      }
    }

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        letGoOfRenderer ??= holdStillRenderer();
        scheduleImage();
      } else {
        letGoOfRenderer?.();
        letGoOfRenderer = null;
      }
    }, drawnWithinOneViewport);
    const resizeObserver = new ResizeObserver(scheduleImage);
    intersectionObserver.observe(container);
    resizeObserver.observe(container);

    return () => {
      isCurrent = false;
      letGoOfRenderer?.();
      cancelAnimationFrame(frameRequest);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, [preset]);

  return (
    <div
      ref={containerRef}
      aria-hidden={alt === undefined ? true : undefined}
      className={`relative overflow-hidden ${className ?? ''}`}
    >
      <HorizonFallback />
      {imageUrl === null ? null : (
        // eslint-disable-next-line @next/next/no-img-element -- a generated blob URL, which next/image cannot optimise
        <img src={imageUrl} alt={alt ?? ''} className="absolute inset-0 size-full object-cover" />
      )}
    </div>
  );
}
