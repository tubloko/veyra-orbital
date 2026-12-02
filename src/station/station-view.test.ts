import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { stationRadius } from './station-dimensions';
import {
  describeCameraTarget,
  easingAmount,
  fitCameraDistance,
  orientAlongSpine,
  orientationFacingRoom,
  turnOrientation,
} from './station-view';

const degreesToRadians = Math.PI / 180;

describe('fitCameraDistance', () => {
  it('fits the radius into the vertical field of view of a wide frame', () => {
    const distance = fitCameraDistance({ aspectRatio: 2, verticalFieldOfViewDegrees: 22 });
    expect(distance * Math.sin(11 * degreesToRadians)).toBeCloseTo(stationRadius);
  });

  it('fits the radius into the horizontal field of view of a tall frame', () => {
    const aspectRatio = 0.5;
    const horizontalHalfAngle = Math.atan(Math.tan(11 * degreesToRadians) * aspectRatio);
    const distance = fitCameraDistance({ aspectRatio, verticalFieldOfViewDegrees: 22 });
    expect(distance * Math.sin(horizontalHalfAngle)).toBeCloseTo(stationRadius);
  });
});

describe('describeCameraTarget', () => {
  const framing = { aspectRatio: 16 / 9, verticalFieldOfViewDegrees: 22 };
  const fittingDistance = fitCameraDistance(framing);

  it('shows the whole station from the fitting distance when no room is chosen', () => {
    expect(describeCameraTarget({ ...framing, viewportWidth: 1440, isRoomChosen: false })).toEqual({
      distance: fittingDistance,
      shift: 0,
    });
  });

  it('moves in to 0.78 of the distance for a chosen room', () => {
    const target = describeCameraTarget({ ...framing, viewportWidth: 375, isRoomChosen: true });
    expect(target.distance).toBeCloseTo(fittingDistance * 0.78);
    expect(target.shift).toBe(0);
  });

  it('shifts the station left of the panel from 1024 px', () => {
    const horizontalHalfAngle = Math.atan(Math.tan(11 * degreesToRadians) * (16 / 9));
    const target = describeCameraTarget({ ...framing, viewportWidth: 1024, isRoomChosen: true });
    expect(target.shift).toBeCloseTo(Math.tan(horizontalHalfAngle) * 0.3);
    expect(
      describeCameraTarget({ ...framing, viewportWidth: 1023, isRoomChosen: true }).shift,
    ).toBe(0);
  });
});

describe('orientationFacingRoom', () => {
  const focusDirection = new Vector3(0.52, 0.2, 0.83).normalize();

  it('turns the outward side of a room toward the viewer', () => {
    const current = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 2.4);
    const outward = new Vector3(1, 0, 0);
    const facing = orientationFacingRoom(current, outward);
    const turnedOutward = outward.clone().applyQuaternion(facing);
    expect(turnedOutward.distanceTo(focusDirection)).toBeCloseTo(0);
  });

  it('takes the shortest turn from where the station is', () => {
    const current = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 0.3);
    const awayFromViewer = new Vector3(1, -0.4, 0).cross(focusDirection).normalize();
    const outwardNow = focusDirection.clone().applyAxisAngle(awayFromViewer, 0.5);
    const outward = outwardNow.applyQuaternion(current.clone().invert());
    const facing = orientationFacingRoom(current, outward);
    expect(facing.angleTo(current)).toBeCloseTo(0.5);
    expect(outward.clone().applyQuaternion(facing).distanceTo(focusDirection)).toBeCloseTo(0);
  });
});

describe('orientAlongSpine', () => {
  it('points the spine along the given direction and keeps the top as close to the hint as it can', () => {
    const spine = new Vector3(-0.65, 0.4, 0.65);
    const orientation = orientAlongSpine(spine, new Vector3(0, 1, 0));
    expect(
      new Vector3(1, 0, 0).applyQuaternion(orientation).distanceTo(spine.clone().normalize()),
    ).toBeCloseTo(0);
    const top = new Vector3(0, 1, 0).applyQuaternion(orientation);
    expect(top.dot(spine)).toBeCloseTo(0);
    expect(top.y).toBeGreaterThan(0.8);
  });
});

describe('turnOrientation', () => {
  it('turns around the vertical for a sideways drag and the horizontal for an upward one', () => {
    const start = new Quaternion();
    const sideways = turnOrientation(start, Math.PI / 2, 0);
    expect(
      new Vector3(1, 0, 0).applyQuaternion(sideways).distanceTo(new Vector3(0, 0, -1)),
    ).toBeCloseTo(0);
    const upward = turnOrientation(start, 0, Math.PI / 2);
    expect(
      new Vector3(0, 1, 0).applyQuaternion(upward).distanceTo(new Vector3(0, 0, 1)),
    ).toBeCloseTo(0);
  });

  it('leaves the original orientation untouched', () => {
    const start = new Quaternion();
    turnOrientation(start, 1, 1);
    expect(start.equals(new Quaternion())).toBe(true);
  });
});

describe('easingAmount', () => {
  it('follows 1 - exp(-5t)', () => {
    expect(easingAmount(0.1)).toBeCloseTo(1 - Math.exp(-0.5));
  });

  it('covers 95% of the way in about 600 ms', () => {
    expect(easingAmount(0.6)).toBeCloseTo(0.95, 2);
  });
});
