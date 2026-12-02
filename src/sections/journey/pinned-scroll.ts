import { clamp } from '@/horizon/horizon-math';

export type PinnedScroll = {
  progress: number;
  isSceneAlone: boolean;
};

type PinnedScrollInput = {
  sectionTop: number;
  sectionHeight: number;
  sceneHeight: number;
  viewportHeight: number;
};

/*
 * A tall section with a sticky scene inside. Progress runs from 0 when the scene pins to 1 when
 * it is released, measured against the scene's own height, which stays fixed while a mobile
 * address bar changes the viewport. The scene is alone on screen only while the sections before
 * and after it are fully out of view: touching the edge of the viewport still counts as in view.
 */
export function measurePinnedScroll({
  sectionTop,
  sectionHeight,
  sceneHeight,
  viewportHeight,
}: PinnedScrollInput): PinnedScroll {
  const pinnedDistance = sectionHeight - sceneHeight;
  const progress = pinnedDistance > 0 ? clamp(-sectionTop / pinnedDistance, 0, 1) : 0;
  const sectionBottom = sectionTop + sectionHeight;
  return {
    progress,
    isSceneAlone: sectionTop < 0 && sectionBottom > viewportHeight,
  };
}

export function measurePinnedElements(section: HTMLElement, scene: HTMLElement): PinnedScroll {
  const bounds = section.getBoundingClientRect();
  return measurePinnedScroll({
    sectionTop: bounds.top,
    sectionHeight: bounds.height,
    sceneHeight: scene.getBoundingClientRect().height,
    viewportHeight: window.innerHeight,
  });
}
