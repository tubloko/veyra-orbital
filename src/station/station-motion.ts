import { Quaternion, Vector3 } from 'three';
import { stationRooms, type StationRoomId } from '@/config/station-rooms';
import { mix } from '@/horizon/horizon-math';
import { stationMotion } from '@/theme/scene-motion';
import { roomOutwardAxes } from './station-model';
import {
  easingAmount,
  orientationFacingRoom,
  turnOrientation,
  type CameraTarget,
} from './station-view';

export type RoomEmphasis = {
  highlight: number;
  dimming: number;
};

/*
 * Everything that moves between frames. It is mutated in place by input and by each frame,
 * outside React, so turning the station never re-renders a component.
 */
export type StationMotion = {
  orientation: Quaternion;
  targetOrientation: Quaternion;
  camera: CameraTarget | null;
  chosenRoomId: StationRoomId | null;
  hoveredRoomId: StationRoomId | null;
  emphasis: Record<StationRoomId, RoomEmphasis>;
  hasVisitorTurned: boolean;
  isDragging: boolean;
  isReducedMotion: boolean;
  // How far the scroll-linked approach has come, from 0 to 1. The station waits until it is 1.
  approach: number;
};

const hoverHighlight = 0.4;
const settledAngle = 0.0005;
const settledAmount = 0.002;
const worldVertical = new Vector3(0, 1, 0);

export function createStationMotion(restingOrientation: Quaternion): StationMotion {
  const unemphasized = () => ({ highlight: 0, dimming: 0 });
  const emphasis: Record<StationRoomId, RoomEmphasis> = {
    wake: unemphasized(),
    nadir: unemphasized(),
    prograde: unemphasized(),
    table: unemphasized(),
    cupola: unemphasized(),
  };
  return {
    orientation: restingOrientation.clone(),
    targetOrientation: restingOrientation.clone(),
    camera: null,
    chosenRoomId: null,
    hoveredRoomId: null,
    emphasis,
    hasVisitorTurned: false,
    isDragging: false,
    isReducedMotion: true,
    approach: 1,
  };
}

/* The model answers pointer and keys only once the visitor has finished approaching it. */
export function isAcceptingInput(motion: StationMotion): boolean {
  return motion.approach >= 1;
}

/* A drag turns the station at once; a key press eases there unless motion is reduced. */
export function turnStation(
  motion: StationMotion,
  yaw: number,
  pitch: number,
  { isImmediate }: { isImmediate: boolean },
) {
  motion.targetOrientation = turnOrientation(motion.targetOrientation, yaw, pitch);
  if (isImmediate || motion.isReducedMotion) {
    motion.orientation = turnOrientation(motion.orientation, yaw, pitch);
  }
  motion.hasVisitorTurned = true;
}

export function chooseRoom(motion: StationMotion, roomId: StationRoomId | null) {
  motion.chosenRoomId = roomId;
  if (roomId !== null) {
    motion.targetOrientation = orientationFacingRoom(
      motion.targetOrientation,
      new Vector3(...roomOutwardAxes[roomId]),
    );
  }
}

function easeNumber(current: number, target: number, amount: number, settled: number) {
  return Math.abs(current - target) > settled ? mix(current, target, amount) : target;
}

/* Moves everything one frame toward where it is going and says whether it is still moving. */
export function advanceStationMotion(
  motion: StationMotion,
  deltaSeconds: number,
  cameraTarget: CameraTarget,
): boolean {
  const amount = motion.isReducedMotion ? 1 : easingAmount(deltaSeconds);
  let isMoving = motion.isDragging;

  const isIdle = !motion.hasVisitorTurned && motion.chosenRoomId === null && motion.approach >= 1;
  if (!motion.isReducedMotion && isIdle) {
    const drift = new Quaternion().setFromAxisAngle(
      worldVertical,
      deltaSeconds * stationMotion.idleDriftRadiansPerSecond,
    );
    motion.orientation.premultiply(drift);
    motion.targetOrientation.premultiply(drift);
    isMoving = true;
  }

  motion.orientation.slerp(motion.targetOrientation, amount);
  if (motion.orientation.angleTo(motion.targetOrientation) > settledAngle) {
    isMoving = true;
  } else {
    motion.orientation.copy(motion.targetOrientation);
  }

  const camera = motion.camera ?? cameraTarget;
  motion.camera = {
    distance: easeNumber(camera.distance, cameraTarget.distance, amount, settledAmount),
    shift: easeNumber(camera.shift, cameraTarget.shift, amount, settledAmount),
  };
  isMoving ||=
    motion.camera.distance !== cameraTarget.distance || motion.camera.shift !== cameraTarget.shift;

  for (const room of stationRooms) {
    const emphasis = motion.emphasis[room.id];
    const isChosen = room.id === motion.chosenRoomId;
    const targetHighlight = isChosen ? 1 : room.id === motion.hoveredRoomId ? hoverHighlight : 0;
    const targetDimming = motion.chosenRoomId !== null && !isChosen ? 1 : 0;
    emphasis.highlight = easeNumber(emphasis.highlight, targetHighlight, amount, settledAmount);
    emphasis.dimming = easeNumber(emphasis.dimming, targetDimming, amount, settledAmount);
    isMoving ||= emphasis.highlight !== targetHighlight || emphasis.dimming !== targetDimming;
  }

  return isMoving;
}
