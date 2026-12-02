import { Vector3 } from 'three';

/*
 * The sizes that decide how far the station reaches, in model units. The solar wings reach
 * furthest, so the outer corner of an array is the radius the camera frames.
 */
export const nodePositions = [-2.55, 2.55] as const;

export const solarWing = {
  tilt: 1.5,
  mastOffset: 4.7,
  mastLength: 7.6,
  blanketOffset: 0.56,
  blanketCentre: 5.3,
  blanketWidth: 0.95,
  blanketThickness: 0.03,
  blanketLength: 6.2,
} as const;

function farthestArrayCorner(): number {
  const corner = new Vector3(
    solarWing.blanketOffset + solarWing.blanketWidth / 2,
    solarWing.blanketThickness / 2,
    solarWing.blanketCentre + solarWing.blanketLength / 2,
  ).applyAxisAngle(new Vector3(0, 0, 1), solarWing.tilt);
  return corner.add(new Vector3(Math.max(...nodePositions), 0, 0)).length();
}

export const stationRadius = farthestArrayCorner();
