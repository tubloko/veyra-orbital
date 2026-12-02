import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import {
  advanceStationMotion,
  chooseRoom,
  createStationMotion,
  isAcceptingInput,
  turnStation,
  type StationMotion,
} from './station-motion';
import { roomOutwardAxes } from './station-model';

const frameSeconds = 1 / 60;
const cameraTarget = { distance: 40, shift: 0 };
const focusDirection = new Vector3(0.52, 0.2, 0.83).normalize();

function createMotion({ isReducedMotion }: { isReducedMotion: boolean }): StationMotion {
  const motion = createStationMotion(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 1));
  motion.isReducedMotion = isReducedMotion;
  return motion;
}

/* Advances until the motion says it has stopped, and returns how many frames that took. */
function framesUntilStill(motion: StationMotion, limit = 600): number {
  for (let frame = 1; frame <= limit; frame += 1) {
    if (!advanceStationMotion(motion, frameSeconds, cameraTarget)) {
      return frame;
    }
  }
  return Number.POSITIVE_INFINITY;
}

function outwardDirection(motion: StationMotion, roomId: keyof typeof roomOutwardAxes) {
  return new Vector3(...roomOutwardAxes[roomId]).normalize().applyQuaternion(motion.orientation);
}

describe('advanceStationMotion', () => {
  it('drifts around the vertical and keeps moving while nobody has touched the station', () => {
    const motion = createMotion({ isReducedMotion: false });
    const before = motion.orientation.clone();
    for (let frame = 0; frame < 60; frame += 1) {
      expect(advanceStationMotion(motion, frameSeconds, cameraTarget)).toBe(true);
    }
    expect(motion.orientation.angleTo(before)).toBeCloseTo(0.05, 3);
  });

  it('stops drifting after the visitor turns the station, and then comes to rest', () => {
    const motion = createMotion({ isReducedMotion: false });
    turnStation(motion, 0.2, 0, { isImmediate: true });
    expect(framesUntilStill(motion)).toBeLessThan(5);
    const resting = motion.orientation.clone();
    expect(advanceStationMotion(motion, frameSeconds, cameraTarget)).toBe(false);
    expect(motion.orientation.equals(resting)).toBe(true);
  });

  it('never drifts with reduced motion and is still from the first frame', () => {
    const motion = createMotion({ isReducedMotion: true });
    const before = motion.orientation.clone();
    expect(advanceStationMotion(motion, frameSeconds, cameraTarget)).toBe(false);
    expect(motion.orientation.equals(before)).toBe(true);
  });

  it('waits for the approach to end before it starts to drift', () => {
    const motion = createMotion({ isReducedMotion: false });
    motion.approach = 0.6;
    const before = motion.orientation.clone();
    expect(advanceStationMotion(motion, frameSeconds, cameraTarget)).toBe(false);
    expect(motion.orientation.equals(before)).toBe(true);
    motion.approach = 1;
    expect(advanceStationMotion(motion, frameSeconds, cameraTarget)).toBe(true);
  });

  it('keeps moving while a drag is held, even when the pointer is still', () => {
    const motion = createMotion({ isReducedMotion: true });
    motion.isDragging = true;
    expect(advanceStationMotion(motion, frameSeconds, cameraTarget)).toBe(true);
  });

  it('eases a key turn over about 600 ms and then stops', () => {
    const motion = createMotion({ isReducedMotion: false });
    turnStation(motion, Math.PI / 12, 0, { isImmediate: false });
    const frames = framesUntilStill(motion);
    expect(frames).toBeGreaterThan(20);
    expect(frames).toBeLessThan(120);
  });
});

describe('isAcceptingInput', () => {
  it('ignores the visitor until the approach has ended', () => {
    const motion = createMotion({ isReducedMotion: false });
    motion.approach = 0;
    expect(isAcceptingInput(motion)).toBe(false);
    motion.approach = 0.99;
    expect(isAcceptingInput(motion)).toBe(false);
    motion.approach = 1;
    expect(isAcceptingInput(motion)).toBe(true);
  });
});

describe('chooseRoom', () => {
  it('turns the chosen room toward the viewer, stops the drift and comes to rest', () => {
    const motion = createMotion({ isReducedMotion: false });
    chooseRoom(motion, 'nadir');
    expect(framesUntilStill(motion)).toBeLessThan(180);
    expect(outwardDirection(motion, 'nadir').distanceTo(focusDirection)).toBeLessThan(0.002);
    expect(motion.emphasis.nadir).toEqual({ highlight: 1, dimming: 0 });
    expect(motion.emphasis.wake).toEqual({ highlight: 0, dimming: 1 });
  });

  it('applies at once with reduced motion', () => {
    const motion = createMotion({ isReducedMotion: true });
    chooseRoom(motion, 'prograde');
    expect(advanceStationMotion(motion, frameSeconds, cameraTarget)).toBe(false);
    expect(outwardDirection(motion, 'prograde').distanceTo(focusDirection)).toBeCloseTo(0);
    expect(motion.emphasis.prograde).toEqual({ highlight: 1, dimming: 0 });
  });

  it('lets every room go again when the choice is cleared', () => {
    const motion = createMotion({ isReducedMotion: true });
    chooseRoom(motion, 'table');
    advanceStationMotion(motion, frameSeconds, cameraTarget);
    chooseRoom(motion, null);
    expect(advanceStationMotion(motion, frameSeconds, cameraTarget)).toBe(false);
    expect(motion.emphasis.table).toEqual({ highlight: 0, dimming: 0 });
    expect(motion.emphasis.cupola).toEqual({ highlight: 0, dimming: 0 });
  });
});
