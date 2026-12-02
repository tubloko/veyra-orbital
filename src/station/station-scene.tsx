'use client';

import { Canvas } from '@react-three/fiber';
import { useState } from 'react';
import type { StationRoomId } from '@/config/station-rooms';
import { choosePixelRatio } from '@/horizon/render-resolution';
import { StationEnvironment } from './station-environment';
import { StationLights } from './station-lights';
import { chooseStationQuality } from './station-quality';
import { StationRig } from './station-rig';
import { stationFieldOfViewDegrees } from './station-view';
import { useViewportWidth } from './use-viewport-width';

export { prepareStationParts } from './station-rig';

type StationSceneProps = {
  viewport: HTMLElement;
  chosenRoomId: StationRoomId | null;
  isReducedMotion: boolean;
  onRoomChosen: (roomId: StationRoomId) => void;
  onFirstFrame: () => void;
};

// Far enough to see the station from the start of the approach, 2 kilometres out.
const cameraSettings = { fov: stationFieldOfViewDegrees, near: 1, far: 1000 };
// The canvas is created again each time the section returns; a slow frame keeps quality reduced.
let hasSeenSlowFrame = false;
// Measuring on scroll would update the canvas position and draw a frame on every scroll of the page.
const measureOnResizeOnly = { scroll: false };

/*
 * Renders only when something changes, so a still station costs nothing. The canvas is created
 * while the stage scrolls into view, so its work is spread over frames: the renderer first, the
 * model a frame later, and its shaders compiled in parallel before it is shown.
 */
export function StationScene({
  viewport,
  chosenRoomId,
  isReducedMotion,
  onRoomChosen,
  onFirstFrame,
}: StationSceneProps) {
  const viewportWidth = useViewportWidth();
  const [hasSlowFrame, setHasSlowFrame] = useState(hasSeenSlowFrame);
  const [isRendererReady, setIsRendererReady] = useState(false);
  const quality = chooseStationQuality({ viewportWidth, hasSlowFrame });
  const isFullQuality = quality === 'full';

  return (
    <Canvas
      frameloop="demand"
      dpr={choosePixelRatio({ devicePixelRatio: window.devicePixelRatio, viewportWidth })}
      shadows={isFullQuality ? 'percentage' : false}
      camera={cameraSettings}
      resize={measureOnResizeOnly}
      onCreated={() => requestAnimationFrame(() => setIsRendererReady(true))}
    >
      <StationLights castsShadows={isFullQuality} />
      {isRendererReady ? (
        <>
          {isFullQuality ? <StationEnvironment /> : null}
          <StationRig
            viewport={viewport}
            chosenRoomId={chosenRoomId}
            isReducedMotion={isReducedMotion}
            onRoomChosen={onRoomChosen}
            onFirstFrame={onFirstFrame}
            onSlowFrame={() => {
              hasSeenSlowFrame = true;
              setHasSlowFrame(true);
            }}
          />
        </>
      ) : null}
    </Canvas>
  );
}
