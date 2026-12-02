import { describe, expect, it } from 'vitest';
import { measurePinnedScroll } from './pinned-scroll';

const sceneHeight = 800;
const sectionHeight = 3000;
const pinnedDistance = sectionHeight - sceneHeight;

function measureAt(sectionTop: number, viewportHeight = sceneHeight) {
  return measurePinnedScroll({ sectionTop, sectionHeight, sceneHeight, viewportHeight });
}

describe('measurePinnedScroll', () => {
  it('is at the start until the section reaches the top of the viewport', () => {
    expect(measureAt(400).progress).toBe(0);
    expect(measureAt(0).progress).toBe(0);
  });

  it('advances with the distance scrolled while the scene is pinned', () => {
    expect(measureAt(-pinnedDistance / 4).progress).toBeCloseTo(0.25);
    expect(measureAt(-pinnedDistance / 2).progress).toBeCloseTo(0.5);
  });

  it('is at the end once the scene is released, and stays there', () => {
    expect(measureAt(-pinnedDistance).progress).toBe(1);
    expect(measureAt(-pinnedDistance - 500).progress).toBe(1);
  });

  it('does not move when a mobile address bar changes the viewport height', () => {
    const withBar = measureAt(-1000, sceneHeight);
    const withoutBar = measureAt(-1000, sceneHeight + 60);

    expect(withoutBar.progress).toBe(withBar.progress);
  });

  it('stays at the start when the section is no taller than its scene', () => {
    const measured = measurePinnedScroll({
      sectionTop: -100,
      sectionHeight: sceneHeight,
      sceneHeight,
      viewportHeight: sceneHeight,
    });

    expect(measured.progress).toBe(0);
  });

  it('fills the viewport alone only while the sections before and after are out of view', () => {
    expect(measureAt(10).isSceneAlone).toBe(false);
    expect(measureAt(0).isSceneAlone).toBe(false);
    expect(measureAt(-1).isSceneAlone).toBe(true);
    expect(measureAt(-pinnedDistance + 1).isSceneAlone).toBe(true);
    expect(measureAt(-pinnedDistance).isSceneAlone).toBe(false);
  });

  it('shares the viewport with the next section when the viewport is taller than the scene', () => {
    const tallViewport = sceneHeight + 60;

    expect(measureAt(-pinnedDistance + 100, tallViewport).isSceneAlone).toBe(true);
    expect(measureAt(-pinnedDistance + 50, tallViewport).isSceneAlone).toBe(false);
  });
});
