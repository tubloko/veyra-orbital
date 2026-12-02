import { Quaternion, Vector3 } from 'three';
import { mix } from '@/horizon/horizon-math';
import { stationMotion } from '@/theme/scene-motion';
import { easingAmount, type CameraTarget } from './station-view';

/*
 * Everything that moves between frames. It is mutated in place by each frame, outside React,
 * so moving the station never re-renders a component.
 */
export type StationMotion = {
  orientation: Quaternion;
  targetOrientation: Quaternion;
  camera: CameraTarget | null;
  isReducedMotion: boolean;
};

const settledAngle = 0.0005;
const settledAmount = 0.002;
const worldVertical = new Vector3(0, 1, 0);

export function createStationMotion(restingOrientation: Quaternion): StationMotion {
  return {
    orientation: restingOrientation.clone(),
    targetOrientation: restingOrientation.clone(),
    camera: null,
    isReducedMotion: true,
  };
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
  let isMoving = false;

  if (!motion.isReducedMotion) {
    const drift = new Quaternion().setFromAxisAngle(
      worldVertical,
      deltaSeconds * stationMotion.idleDriftRadiansPerSecond,
    );
    motion.orientation.premultiply(drift);
    motion.targetOrientation.premultiply(drift);
    isMoving = true;
  }

  if (motion.orientation.angleTo(motion.targetOrientation) > settledAngle) {
    motion.orientation.slerp(motion.targetOrientation, amount);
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

  return isMoving;
}
