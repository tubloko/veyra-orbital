'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

/*
 * Decides when a scene may mount its live canvas: only while the scene is alone on screen.
 * Canvases attach and release their WebGL contexts from intersection observer callbacks, which
 * arrive in no fixed order between observers, so this orders the hand-over itself. Leaving
 * unmounts the canvas at once, releasing its context before any other canvas can attach.
 * Arriving waits one frame, by which time the canvas that was on screen has released its own.
 */
export function useExclusiveCanvas() {
  const [isCanvasMounted, setIsCanvasMounted] = useState(false);
  const mountFrameRef = useRef(0);

  useEffect(() => () => cancelAnimationFrame(mountFrameRef.current), []);

  function followScene(isSceneAlone: boolean) {
    if (!isSceneAlone) {
      cancelAnimationFrame(mountFrameRef.current);
      mountFrameRef.current = 0;
      if (isCanvasMounted) {
        flushSync(() => setIsCanvasMounted(false));
      }
      return;
    }
    if (!isCanvasMounted && mountFrameRef.current === 0) {
      mountFrameRef.current = requestAnimationFrame(() => {
        mountFrameRef.current = 0;
        flushSync(() => setIsCanvasMounted(true));
      });
    }
  }

  return { isCanvasMounted, followScene };
}
