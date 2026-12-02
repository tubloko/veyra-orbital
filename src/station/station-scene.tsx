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

type StationSceneProps = {
  viewport: HTMLElement;
  chosenRoomId: StationRoomId | null;
  isReducedMotion: boolean;
  onRoomChosen: (roomId: StationRoomId) => void;
  onFirstFrame: () => void;
};

const cameraSettings = { fov: stationFieldOfViewDegrees, near: 1, far: 400 };
// Measuring on scroll would update the canvas position and draw a frame on every scroll of the page.
const measureOnResizeOnly = { scroll: false };

/* Renders only when something changes, so a still station costs nothing. */
export function StationScene({
  viewport,
  chosenRoomId,
  isReducedMotion,
  onRoomChosen,
  onFirstFrame,
}: StationSceneProps) {
  const viewportWidth = useViewportWidth();
  const [hasSlowFrame, setHasSlowFrame] = useState(false);
  const quality = chooseStationQuality({ viewportWidth, hasSlowFrame });
  const isFullQuality = quality === 'full';

  return (
    <Canvas
      frameloop="demand"
      dpr={choosePixelRatio({ devicePixelRatio: window.devicePixelRatio, viewportWidth })}
      shadows={isFullQuality ? 'percentage' : false}
      camera={cameraSettings}
      resize={measureOnResizeOnly}
    >
      <StationLights castsShadows={isFullQuality} />
      {isFullQuality ? <StationEnvironment /> : null}
      <StationRig
        viewport={viewport}
        chosenRoomId={chosenRoomId}
        isReducedMotion={isReducedMotion}
        onRoomChosen={onRoomChosen}
        onFirstFrame={onFirstFrame}
        onSlowFrame={() => setHasSlowFrame(true)}
      />
    </Canvas>
  );
}
