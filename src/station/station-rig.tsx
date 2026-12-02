'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Vector3, type Group } from 'three';
import { readThemeToken } from '@/theme/read-theme-token';
import { createStationMaterials } from './station-materials';
import { StationModel, roomHullRepeats, type RoomHulls } from './station-model';
import { advanceStationMotion, createStationMotion } from './station-motion';
import { pauseFrameWatch, recordAnimatedFrame, startFrameWatch } from './station-quality';
import { describeCameraTarget, orientAlongSpine, stationFieldOfViewDegrees } from './station-view';

type StationRigProps = {
  viewport: HTMLElement;
  isReducedMotion: boolean;
  onFirstFrame: () => void;
  onSlowFrame: () => void;
};

/*
 * At rest the spine points toward the viewer and the sun, so sunlight rakes along the modules,
 * the arrays throw shadow across the hull and the far side falls into earthshine.
 */
const restingOrientation = orientAlongSpine(new Vector3(-0.65, 0.4, 0.65), new Vector3(0.4, 1, 0));
const longestFrameSeconds = 0.05;

function useRoomMaterials() {
  const parts = useMemo(() => {
    const materials = createStationMaterials({
      cupolaFrame: readThemeToken('color-bone-faint'),
      windowLight: readThemeToken('color-amber'),
    });
    const repeats = roomHullRepeats();
    const roomHulls = {
      wake: materials.createHull(...repeats.wake),
      nadir: materials.createHull(...repeats.nadir),
      prograde: materials.createHull(...repeats.prograde),
      table: materials.createHull(...repeats.table),
      cupola: materials.createHull(...repeats.cupola),
    } satisfies RoomHulls;
    return { materials, roomHulls, capsuleHull: materials.createHull(2, 1) };
  }, []);
  useEffect(() => () => parts.materials.dispose(), [parts]);
  return parts;
}

export function StationRig({
  viewport,
  isReducedMotion,
  onFirstFrame,
  onSlowFrame,
}: StationRigProps) {
  const invalidate = useThree((state) => state.invalidate);
  const stationRef = useRef<Group>(null);
  const { materials, roomHulls, capsuleHull } = useRoomMaterials();
  const motionRef = useRef(createStationMotion(restingOrientation));
  const frames = useRef({
    watch: startFrameWatch(),
    didRequestNext: false,
    isVisible: false,
    hasPainted: false,
    hasReportedSlowFrame: false,
  });
  const reports = useRef({ onFirstFrame, onSlowFrame });
  useEffect(() => {
    reports.current = { onFirstFrame, onSlowFrame };
  });

  useEffect(() => {
    motionRef.current.isReducedMotion = isReducedMotion;
    invalidate();
  }, [isReducedMotion, invalidate]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      frames.current.isVisible = entry?.isIntersecting ?? false;
      if (frames.current.isVisible) {
        invalidate();
      }
    });
    // A hidden tab draws no frames, so the wait until it is shown again must not count as one.
    const handleVisibilityChange = () => {
      frames.current.didRequestNext = false;
      invalidate();
    };
    observer.observe(viewport);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [viewport, invalidate]);

  useFrame((state, deltaSeconds) => {
    const station = stationRef.current;
    if (station === null) {
      return;
    }
    const frame = frames.current;
    const motion = motionRef.current;
    const now = performance.now();
    frame.watch = recordAnimatedFrame(
      frame.didRequestNext ? frame.watch : pauseFrameWatch(frame.watch),
      now,
    );
    if (frame.watch.hasSlowFrame && !frame.hasReportedSlowFrame) {
      frame.hasReportedSlowFrame = true;
      reports.current.onSlowFrame();
    }

    const cameraTarget = describeCameraTarget({
      aspectRatio: state.size.width / state.size.height,
      verticalFieldOfViewDegrees: stationFieldOfViewDegrees,
      viewportWidth: window.innerWidth,
      isRoomChosen: false,
    });
    const isMoving = advanceStationMotion(
      motion,
      Math.min(deltaSeconds, longestFrameSeconds),
      cameraTarget,
    );
    station.quaternion.copy(motion.orientation);
    const { distance, shift } = motion.camera ?? cameraTarget;
    state.camera.position.set(shift * distance, 0, distance);
    state.camera.lookAt(shift * distance, 0, 0);

    frame.didRequestNext = isMoving && frame.isVisible;
    if (frame.didRequestNext) {
      invalidate();
    }
    if (!frame.hasPainted) {
      frame.hasPainted = true;
      reports.current.onFirstFrame();
    }
  });

  return (
    <group ref={stationRef} quaternion={restingOrientation}>
      <StationModel materials={materials} roomHulls={roomHulls} capsuleHull={capsuleHull} />
    </group>
  );
}
