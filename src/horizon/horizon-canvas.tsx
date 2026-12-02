'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { HorizonFallback } from './horizon-fallback';
import type { HorizonParameters } from './horizon-parameters';
import { createHorizonRenderer, type HorizonRenderer } from './horizon-renderer';
import { chooseRenderSizeForDisplay } from './render-resolution';

export type HorizonFrame = {
  elapsedMilliseconds: number;
  aspectRatio: number;
};

type HorizonCanvasProps = {
  describeFrame: (frame: HorizonFrame) => HorizonParameters;
  isAnimated: boolean;
  className?: string;
};

type CanvasState = 'pending' | 'painted' | 'lost' | 'unavailable';

/*
 * The canvas exists only while it is on screen: its WebGL context is created when it enters
 * the viewport and released when it leaves. An animated canvas draws every frame; a still one
 * draws again only when the page scrolls or the canvas changes size.
 */
export function HorizonCanvas({ describeFrame, isAnimated, className }: HorizonCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<CanvasState>('pending');
  const describeCurrentFrame = useEffectEvent(describeFrame);

  useEffect(() => {
    const container = containerRef.current;
    if (container === null) {
      return;
    }
    const startedAt = performance.now();
    let canvas: HTMLCanvasElement | null = null;
    let renderer: HorizonRenderer | null = null;
    let isUnavailable = false;
    let isShowingFrame = false;
    let frameRequest = 0;

    function draw() {
      frameRequest = 0;
      if (renderer === null || container === null) {
        return;
      }
      const size = chooseRenderSizeForDisplay(container.clientWidth, container.clientHeight);
      let isDrawn = false;
      try {
        isDrawn = renderer.render(
          describeCurrentFrame({
            elapsedMilliseconds: performance.now() - startedAt,
            aspectRatio: size.width / size.height,
          }),
          size,
        );
      } catch (error) {
        showFallback(error);
        return;
      }
      if (!isDrawn) {
        return;
      }
      if (!isShowingFrame) {
        isShowingFrame = true;
        setState('painted');
      }
      if (isAnimated) {
        requestDraw();
      }
    }

    function requestDraw() {
      if (frameRequest === 0 && renderer !== null && document.visibilityState === 'visible') {
        frameRequest = requestAnimationFrame(draw);
      }
    }

    function attach() {
      if (renderer !== null || isUnavailable || container === null) {
        return;
      }
      const newCanvas = document.createElement('canvas');
      newCanvas.className =
        'absolute inset-0 size-full opacity-0 group-data-[state=painted]:opacity-100 motion-full:group-data-[state=painted]:transition-opacity motion-full:group-data-[state=painted]:duration-slow motion-full:group-data-[state=painted]:ease-out';
      try {
        renderer = createHorizonRenderer(newCanvas, {
          onContextLost: handleContextLost,
          onContextRestored: requestDraw,
        });
      } catch (error) {
        showFallback(error);
        return;
      }
      if (renderer === null) {
        showFallback();
        return;
      }
      canvas = newCanvas;
      container.append(canvas);
      draw();
    }

    function handleContextLost() {
      cancelAnimationFrame(frameRequest);
      frameRequest = 0;
      isShowingFrame = false;
      setState('lost');
    }

    function showFallback(error?: unknown) {
      detach();
      isUnavailable = true;
      setState('unavailable');
      if (error !== undefined) {
        reportError(error);
      }
    }

    function detach() {
      cancelAnimationFrame(frameRequest);
      frameRequest = 0;
      renderer?.release();
      renderer = null;
      canvas?.remove();
      canvas = null;
    }

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        attach();
      } else {
        detach();
      }
    });
    const resizeObserver = new ResizeObserver(requestDraw);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        requestDraw();
      } else {
        cancelAnimationFrame(frameRequest);
        frameRequest = 0;
      }
    };

    intersectionObserver.observe(container);
    resizeObserver.observe(container);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (!isAnimated) {
      window.addEventListener('scroll', requestDraw, { passive: true });
    }

    return () => {
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('scroll', requestDraw);
      detach();
    };
  }, [isAnimated]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-state={state}
      className={`group overflow-hidden ${className ?? ''}`}
    >
      <HorizonFallback className="group-data-[state=painted]:opacity-0 motion-full:group-data-[state=pending]:opacity-0" />
    </div>
  );
}
