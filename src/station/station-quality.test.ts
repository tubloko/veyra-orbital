import { describe, expect, it } from 'vitest';
import {
  chooseStationQuality,
  pauseFrameWatch,
  recordAnimatedFrame,
  startFrameWatch,
  type FrameWatch,
} from './station-quality';

function recordFrames(watch: FrameWatch, frameTimes: readonly number[]): FrameWatch {
  return frameTimes.reduce(recordAnimatedFrame, watch);
}

describe('chooseStationQuality', () => {
  it('renders shadows and reflections from 768 px while every frame is fast', () => {
    expect(chooseStationQuality({ viewportWidth: 768, hasSlowFrame: false })).toBe('full');
    expect(chooseStationQuality({ viewportWidth: 1920, hasSlowFrame: false })).toBe('full');
  });

  it('drops them below 768 px', () => {
    expect(chooseStationQuality({ viewportWidth: 767, hasSlowFrame: false })).toBe('reduced');
    expect(chooseStationQuality({ viewportWidth: 375, hasSlowFrame: false })).toBe('reduced');
  });

  it('drops them on any width once a frame was slow', () => {
    expect(chooseStationQuality({ viewportWidth: 1440, hasSlowFrame: true })).toBe('reduced');
  });
});

describe('frame watch', () => {
  const warmedUp = recordFrames(startFrameWatch(), [0, 300, 600, 616]);

  it('ignores the first frames, which compile shaders and upload textures', () => {
    expect(warmedUp.hasSlowFrame).toBe(false);
  });

  it('notices a frame longer than 24 ms', () => {
    expect(recordFrames(warmedUp, [641]).hasSlowFrame).toBe(true);
  });

  it('accepts a frame of exactly 24 ms', () => {
    expect(recordFrames(warmedUp, [640, 656]).hasSlowFrame).toBe(false);
  });

  it('keeps a slow frame on record after fast ones', () => {
    expect(recordFrames(warmedUp, [700, 716, 732]).hasSlowFrame).toBe(true);
  });

  it('does not count the pause between two animations as a frame', () => {
    const paused = pauseFrameWatch(recordFrames(warmedUp, [632]));
    expect(recordFrames(paused, [5000, 5016]).hasSlowFrame).toBe(false);
  });

  it('measures frames again after a pause', () => {
    const paused = pauseFrameWatch(warmedUp);
    expect(recordFrames(paused, [5000, 5030]).hasSlowFrame).toBe(true);
  });
});
