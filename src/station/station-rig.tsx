'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import {
  Color,
  Vector3,
  Raycaster,
  Vector2,
  type Group,
  type MeshStandardMaterial,
  type Object3D,
} from 'three';
import { stationRooms, type StationRoomId } from '@/config/station-rooms';
import { readThemeToken } from '@/theme/read-theme-token';
import { stationMaterials } from '@/theme/scene-colors';
import { createStationMaterials } from './station-materials';
import { StationModel, roomHullRepeats, type RoomHulls } from './station-model';
import {
  advanceStationMotion,
  chooseRoom,
  createStationMotion,
  type StationMotion,
} from './station-motion';
import { approachCameraDistance, measureApproachOnPage } from './station-approach';
import { pauseFrameWatch, recordAnimatedFrame, startFrameWatch } from './station-quality';
import { describeCameraTarget, orientAlongSpine, stationFieldOfViewDegrees } from './station-view';
import { useStationInput } from './use-station-input';

type StationRigProps = {
  viewport: HTMLElement;
  chosenRoomId: StationRoomId | null;
  isReducedMotion: boolean;
  onRoomChosen: (roomId: StationRoomId) => void;
  onFirstFrame: () => void;
  onSlowFrame: () => void;
};

/*
 * At rest the spine points toward the viewer and the sun, so sunlight rakes along the modules,
 * the arrays throw shadow across the hull and the far side falls into earthshine.
 */
const restingOrientation = orientAlongSpine(new Vector3(-0.65, 0.4, 0.65), new Vector3(0.4, 1, 0));
// The canvas is released whenever the section leaves the screen; the station keeps its pose and
// choice for when it comes back.
let rememberedMotion: StationMotion | null = null;

function recallStationMotion(): StationMotion {
  rememberedMotion ??= createStationMotion(restingOrientation);
  return rememberedMotion;
}

const chosenEmission = 0.2;
const otherRoomDarkening = 0.6;
const longestFrameSeconds = 0.05;

function findRoomId(object: Object3D | null): StationRoomId | null {
  for (let current = object; current !== null; current = current.parent) {
    const room = stationRooms.find(({ id }) => id === current.userData.roomId);
    if (room !== undefined) {
      return room.id;
    }
  }
  return null;
}

function createStationParts() {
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
}

let preparedParts: ReturnType<typeof createStationParts> | null = null;

/*
 * Materials and their drawn textures belong to no WebGL context, so they are made once, ahead of
 * time, and reused each time the canvas is created again.
 */
export function prepareStationParts() {
  preparedParts ??= createStationParts();
  return preparedParts;
}

function applyEmphasis(
  roomHulls: Record<StationRoomId, MeshStandardMaterial>,
  motion: StationMotion,
  colors: { hull: Color; amber: Color },
) {
  for (const { id } of stationRooms) {
    const material = roomHulls[id];
    const emphasis = motion.emphasis[id];
    material.color.copy(colors.hull).multiplyScalar(1 - otherRoomDarkening * emphasis.dimming);
    material.emissive.copy(colors.amber).multiplyScalar(chosenEmission * emphasis.highlight);
  }
}

export function StationRig({
  viewport,
  chosenRoomId,
  isReducedMotion,
  onRoomChosen,
  onFirstFrame,
  onSlowFrame,
}: StationRigProps) {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const getState = useThree((state) => state.get);
  const stationRef = useRef<Group>(null);
  const { materials, roomHulls, capsuleHull } = prepareStationParts();
  const [isCompiled, setIsCompiled] = useState(false);
  const motionRef = useRef(recallStationMotion());
  const [colors] = useState(() => ({
    hull: new Color(stationMaterials.hull),
    amber: new Color(readThemeToken('color-amber')),
  }));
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

  const [raycaster] = useState(() => new Raycaster());
  function pickRoom(clientX: number, clientY: number): StationRoomId | null {
    const station = stationRef.current;
    if (station === null) {
      return null;
    }
    const bounds = viewport.getBoundingClientRect();
    const pointer = new Vector2(
      ((clientX - bounds.left) / bounds.width) * 2 - 1,
      -((clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const [nearest] = raycaster.intersectObject(station, true);
    return findRoomId(nearest?.object ?? null);
  }

  useStationInput({
    viewport,
    motionRef,
    pickRoom,
    onRoomChosen,
    requestFrame: () => invalidate(),
  });

  // Shaders compile in parallel before the model is shown, so its first frame does not stall.
  useEffect(() => {
    const { gl, scene, camera: sceneCamera } = getState();
    let isCancelled = false;
    void gl.compileAsync(scene, sceneCamera).then(() => {
      if (!isCancelled) {
        setIsCompiled(true);
        invalidate();
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [getState, invalidate]);

  useEffect(() => {
    const motion = motionRef.current;
    return () => {
      motion.isDragging = false;
      motion.hoveredRoomId = null;
    };
  }, []);

  useEffect(() => {
    motionRef.current.isReducedMotion = isReducedMotion;
    invalidate();
  }, [isReducedMotion, invalidate]);

  useEffect(() => {
    chooseRoom(motionRef.current, chosenRoomId);
    invalidate();
  }, [chosenRoomId, invalidate]);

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
    // While the approach runs, the camera follows scroll, so a scroll that moves it draws a frame.
    const handleScroll = () => {
      const motion = motionRef.current;
      if (frames.current.isVisible && !motion.isReducedMotion) {
        if (measureApproachOnPage(viewport) !== motion.approach) {
          invalidate();
        }
      }
    };
    observer.observe(viewport);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('scroll', handleScroll);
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

    motion.approach = motion.isReducedMotion ? 1 : measureApproachOnPage(viewport);
    const cameraTarget = describeCameraTarget({
      aspectRatio: state.size.width / state.size.height,
      verticalFieldOfViewDegrees: stationFieldOfViewDegrees,
      viewportWidth: window.innerWidth,
      isRoomChosen: motion.chosenRoomId !== null,
    });
    const isMoving = advanceStationMotion(
      motion,
      Math.min(deltaSeconds, longestFrameSeconds),
      cameraTarget,
    );
    station.quaternion.copy(motion.orientation);
    const { distance: framedDistance, shift } = motion.camera ?? cameraTarget;
    const distance = approachCameraDistance(framedDistance, motion.approach);
    state.camera.position.set(shift * distance, 0, distance);
    state.camera.lookAt(shift * distance, 0, 0);
    applyEmphasis(roomHulls, motion, colors);

    frame.didRequestNext = isMoving && frame.isVisible;
    if (frame.didRequestNext) {
      invalidate();
    }
    if (!frame.hasPainted && station.visible) {
      frame.hasPainted = true;
      reports.current.onFirstFrame();
    }
  });

  return (
    <group ref={stationRef} quaternion={restingOrientation} visible={isCompiled}>
      <StationModel materials={materials} roomHulls={roomHulls} capsuleHull={capsuleHull} />
    </group>
  );
}
