'use client';

import { useEffect, useEffectEvent, type RefObject } from 'react';
import { measurePinnedElements, type PinnedScroll } from './pinned-scroll';

/*
 * Calls onScroll once per frame in which the page scrolled or resized, and once on start. It
 * runs in an animation frame, before the browser updates intersection observers for that frame.
 */
export function usePinnedScroll(
  sectionRef: RefObject<HTMLElement | null>,
  sceneRef: RefObject<HTMLElement | null>,
  isEnabled: boolean,
  onScroll: (scroll: PinnedScroll) => void,
) {
  const handleScroll = useEffectEvent(onScroll);

  useEffect(() => {
    const section = sectionRef.current;
    const scene = sceneRef.current;
    if (!isEnabled || section === null || scene === null) {
      return;
    }
    let frameRequest = 0;
    const update = () => {
      frameRequest = 0;
      handleScroll(measurePinnedElements(section, scene));
    };
    const requestUpdate = () => {
      if (frameRequest === 0) {
        frameRequest = requestAnimationFrame(update);
      }
    };

    requestUpdate();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      cancelAnimationFrame(frameRequest);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [isEnabled, sectionRef, sceneRef]);
}
