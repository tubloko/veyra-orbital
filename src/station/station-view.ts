import { MathUtils, Matrix4, Quaternion, Vector3 } from 'three';
import { stationMotion } from '@/theme/scene-motion';
import { stationRadius } from './station-dimensions';

type Framing = {
  aspectRatio: number;
  verticalFieldOfViewDegrees: number;
};

type CameraTargetInput = Framing & {
  viewportWidth: number;
  isRoomChosen: boolean;
};

export type CameraTarget = {
  distance: number;
  shift: number;
};

export const stationFieldOfViewDegrees = 22;
const chosenRoomDistanceShare = 0.78;
const panelShiftShare = 0.3;
const panelBesideModelWidth = 1024;
const focusDirection = new Vector3(0.52, 0.2, 0.83).normalize();
const worldVertical = new Vector3(0, 1, 0);
const worldHorizontal = new Vector3(1, 0, 0);

function halfAngles({ aspectRatio, verticalFieldOfViewDegrees }: Framing) {
  const vertical = MathUtils.degToRad(verticalFieldOfViewDegrees / 2);
  return { vertical, horizontal: Math.atan(Math.tan(vertical) * aspectRatio) };
}

export function fitCameraDistance(framing: Framing): number {
  const { vertical, horizontal } = halfAngles(framing);
  return stationRadius / Math.sin(Math.min(vertical, horizontal));
}

/* The shift is a share of the camera distance, so the station keeps its place while zooming. */
export function describeCameraTarget({
  viewportWidth,
  isRoomChosen,
  ...framing
}: CameraTargetInput): CameraTarget {
  const fittingDistance = fitCameraDistance(framing);
  if (!isRoomChosen) {
    return { distance: fittingDistance, shift: 0 };
  }
  const isPanelBesideModel = viewportWidth >= panelBesideModelWidth;
  return {
    distance: fittingDistance * chosenRoomDistanceShare,
    shift: isPanelBesideModel ? Math.tan(halfAngles(framing).horizontal) * panelShiftShare : 0,
  };
}

/* Swings the station the shortest way until the room's outward side faces the viewer. */
export function orientationFacingRoom(orientation: Quaternion, outwardAxis: Vector3): Quaternion {
  const outwardNow = outwardAxis.clone().normalize().applyQuaternion(orientation);
  const swing = new Quaternion().setFromUnitVectors(outwardNow, focusDirection);
  return orientation.clone().premultiply(swing);
}

/* The station's spine is its x axis and the Earth side is its negative y axis. */
export function orientAlongSpine(spine: Vector3, upHint: Vector3): Quaternion {
  const along = spine.clone().normalize();
  const up = upHint.clone().addScaledVector(along, -upHint.dot(along)).normalize();
  const across = along.clone().cross(up);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(along, up, across));
}

export function turnOrientation(orientation: Quaternion, yaw: number, pitch: number): Quaternion {
  const turn = new Quaternion()
    .setFromAxisAngle(worldVertical, yaw)
    .multiply(new Quaternion().setFromAxisAngle(worldHorizontal, pitch));
  return orientation.clone().premultiply(turn);
}

export function easingAmount(deltaSeconds: number): number {
  return 1 - Math.exp(-stationMotion.easingRatePerSecond * deltaSeconds);
}
