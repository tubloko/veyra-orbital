'use client';

import { Component, useEffect, useState, type ReactNode } from 'react';
import { stationCopy } from '@/config/station';
import type { StationRoomId } from '@/config/station-rooms';
import { HorizonFallback } from '@/horizon/horizon-fallback';
import { HorizonStill } from '@/horizon/horizon-still';
import { usePrefersReducedMotion } from '@/motion/use-prefers-reduced-motion';
import type { StationScene as StationSceneComponent } from './station-scene';
import { useStationSectionState, type SceneStatus } from './station-section-state';
import { waitForHeroSunrise } from './wait-for-hero-sunrise';

type StationViewportProps = {
  chosenRoomId: StationRoomId | null;
  status: SceneStatus;
  onRoomChosen: (roomId: StationRoomId) => void;
  onStatusChange: (status: SceneStatus) => void;
};

type SceneBoundaryProps = {
  onError: () => void;
  children: ReactNode;
};

const loadStationScene = () => import('./station-scene');

const loadedWithinOneViewport = { rootMargin: '100% 0px' };
// Kept for a viewport above the screen, so scrolling back up finds the model already drawn. The
// bottom edge stays exact, for the hand-over with the journey's canvas above the section.
const keptAfterScrollingPast = { rootMargin: '100% 0px 0px 0px' };

class SceneBoundary extends Component<SceneBoundaryProps, { hasFailed: boolean }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override componentDidCatch() {
    this.props.onError();
  }

  override render() {
    return this.state.hasFailed ? null : this.props.children;
  }
}

function canUseWebGl2(): boolean {
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
}

/*
 * The model's code loads once the stage is within one viewport of the screen. While the page has
 * not been scrolled and the stage is still below the fold, loading waits for the first scroll,
 * and it always waits for the hero's sunrise to end, so neither the 3D code nor the horizon still
 * behind the model competes with the hero; until then the static horizon stands in for the
 * still. The model's WebGL context exists only from when the section enters the screen until it
 * is a viewport above it, so the page never holds it beside the scenes above, and it is ready
 * before the stage scrolls into view.
 */
export function StationViewport({
  chosenRoomId,
  status,
  onRoomChosen,
  onStatusChange,
}: StationViewportProps) {
  const isReducedMotion = usePrefersReducedMotion();
  const { viewport, setViewport } = useStationSectionState();
  const [isSectionOnScreen, setIsSectionOnScreen] = useState(false);
  // Held once loaded, so the scene mounts in the same frame the section arrives, without a
  // suspended render first.
  const [StationScene, setStationScene] = useState<typeof StationSceneComponent | null>(null);

  useEffect(() => {
    if (viewport === null) {
      return;
    }
    let isNear = false;
    let isCancelled = false;

    async function load() {
      await waitForHeroSunrise();
      if (isCancelled) {
        return;
      }
      if (!canUseWebGl2()) {
        onStatusChange('unavailable');
        return;
      }
      onStatusChange('loading');
      try {
        const { StationScene: LoadedScene, prepareStationParts } = await loadStationScene();
        if (isCancelled) {
          return;
        }
        setStationScene(() => LoadedScene);
        // In a task of its own, so evaluating the code and drawing the textures stay short.
        setTimeout(prepareStationParts);
      } catch (error) {
        reportError(error);
        onStatusChange('unavailable');
      }
    }

    function loadWhenWanted() {
      if (!isNear || viewport === null) {
        return;
      }
      const isOnScreen = viewport.getBoundingClientRect().top < window.innerHeight;
      if (window.scrollY === 0 && !isOnScreen) {
        return;
      }
      stopWatching();
      void load();
    }

    const observer = new IntersectionObserver(([entry]) => {
      isNear = entry?.isIntersecting ?? false;
      loadWhenWanted();
    }, loadedWithinOneViewport);

    function stopWatching() {
      observer.disconnect();
      window.removeEventListener('scroll', loadWhenWanted);
    }

    observer.observe(viewport);
    window.addEventListener('scroll', loadWhenWanted, { passive: true });
    return () => {
      isCancelled = true;
      stopWatching();
    };
  }, [viewport, onStatusChange]);

  useEffect(() => {
    if (viewport === null) {
      return;
    }
    const section = viewport.closest('section');
    if (section === null) {
      return;
    }
    let arrivalFrame = 0;
    // Leaving releases the context at once; arriving waits a frame, by which time a scene above
    // that was still on screen has released its own.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(arrivalFrame);
      if (entry?.isIntersecting) {
        arrivalFrame = requestAnimationFrame(() => setIsSectionOnScreen(true));
      } else {
        setIsSectionOnScreen(false);
      }
    }, keptAfterScrollingPast);
    observer.observe(section);
    return () => {
      cancelAnimationFrame(arrivalFrame);
      observer.disconnect();
    };
  }, [viewport]);

  const isShown = status === 'shown';
  const hasScene = (status === 'loading' || isShown) && isSectionOnScreen;

  // The ring is drawn by a pseudo-element above the backdrop and the scrims, which would cover an
  // outline. From 1024 px the stage reaches up behind the header, so the ring starts below it.
  return (
    <div
      ref={setViewport}
      tabIndex={isShown ? 0 : undefined}
      role={isShown ? 'group' : undefined}
      aria-label={isShown ? stationCopy.viewportLabel : undefined}
      className="relative aspect-square max-h-station-viewport w-full touch-pan-y select-none focus-visible:outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-xs focus-visible:after:z-3 focus-visible:after:border-2 focus-visible:after:border-amber lg:absolute lg:inset-0 lg:aspect-auto lg:h-full lg:max-h-none lg:focus-visible:after:top-4xl"
      data-shown={isShown}
    >
      <div className="absolute inset-0 mask-b-from-72%">
        {status === 'waiting' ? (
          <HorizonFallback />
        ) : (
          <HorizonStill preset="stationBackdrop" className="size-full" />
        )}
      </div>
      {hasScene && StationScene !== null && viewport !== null ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 cursor-grab opacity-0 in-data-[dragging=true]:cursor-grabbing in-data-[over-room=true]:cursor-pointer in-data-[shown=true]:opacity-100 motion-full:transition-opacity motion-full:duration-slow motion-full:ease-out"
        >
          <SceneBoundary onError={() => onStatusChange('unavailable')}>
            <StationScene
              viewport={viewport}
              chosenRoomId={chosenRoomId}
              isReducedMotion={isReducedMotion}
              onRoomChosen={onRoomChosen}
              onFirstFrame={() => onStatusChange('shown')}
            />
          </SceneBoundary>
        </div>
      ) : null}
    </div>
  );
}
