import { describe, expect, it } from 'vitest';
import {
  approachCameraDistance,
  describeApproachDistance,
  measureApproach,
  remainingMetres,
} from './station-approach';

describe('measureApproach', () => {
  it('starts as the stage enters the bottom of the viewport', () => {
    expect(
      measureApproach({
        stageTop: 900,
        viewportHeight: 900,
        scrollRemaining: 5000,
        stageOffset: 0,
      }),
    ).toBe(0);
    expect(
      measureApproach({
        stageTop: 2000,
        viewportHeight: 900,
        scrollRemaining: 5000,
        stageOffset: 0,
      }),
    ).toBe(0);
  });

  it('ends as the top of the section reaches the top of the viewport, and stays ended below that', () => {
    expect(
      measureApproach({ stageTop: 0, viewportHeight: 900, scrollRemaining: 5000, stageOffset: 0 }),
    ).toBe(1);
    expect(
      measureApproach({
        stageTop: -400,
        viewportHeight: 900,
        scrollRemaining: 5000,
        stageOffset: 0,
      }),
    ).toBe(1);
  });

  it('ends where the stage stops when the page ends before the stage reaches the top', () => {
    expect(
      measureApproach({ stageTop: 300, viewportHeight: 900, scrollRemaining: 0, stageOffset: 0 }),
    ).toBe(1);
    expect(
      measureApproach({ stageTop: 600, viewportHeight: 900, scrollRemaining: 300, stageOffset: 0 }),
    ).toBe(0.5);
  });

  it('ends when the section fills the viewport, while the stage is still lower down', () => {
    const section = { viewportHeight: 900, scrollRemaining: 5000, stageOffset: 450 };
    expect(measureApproach({ ...section, stageTop: 900 })).toBe(0);
    expect(measureApproach({ ...section, stageTop: 675 })).toBe(0.5);
    expect(measureApproach({ ...section, stageTop: 450 })).toBe(1);
    expect(measureApproach({ ...section, stageTop: 200 })).toBe(1);
  });

  it('ends at once when the stage sits a whole viewport below the section top', () => {
    const section = { viewportHeight: 900, scrollRemaining: 5000, stageOffset: 1000 };
    expect(measureApproach({ ...section, stageTop: 1200 })).toBe(0);
    expect(measureApproach({ ...section, stageTop: 1000 })).toBe(1);
  });

  it('follows scroll directly in between', () => {
    expect(
      measureApproach({
        stageTop: 225,
        viewportHeight: 900,
        scrollRemaining: 5000,
        stageOffset: 0,
      }),
    ).toBe(0.75);
  });
});

describe('remainingMetres', () => {
  it('counts down from 2 kilometres to 0 metres', () => {
    expect(remainingMetres(0)).toBe(2000);
    expect(remainingMetres(0.5)).toBe(1000);
    expect(remainingMetres(1)).toBe(0);
  });
});

describe('approachCameraDistance', () => {
  it('arrives exactly at the default framing, so nothing jumps when the approach ends', () => {
    expect(approachCameraDistance(46, 1)).toBe(46);
  });

  it('starts far enough away that the station is a speck', () => {
    expect(approachCameraDistance(46, 0) / 46).toBeGreaterThan(10);
  });

  it('only ever comes closer as the visitor scrolls on', () => {
    const distances = [0, 0.25, 0.5, 0.75, 0.9, 1].map((progress) =>
      approachCameraDistance(46, progress),
    );
    distances.slice(1).forEach((distance, index) => {
      expect(distance).toBeLessThan(distances[index] ?? Number.POSITIVE_INFINITY);
    });
  });
});

describe('describeApproachDistance', () => {
  it('shows kilometres with one decimal from 1 kilometre up', () => {
    expect(describeApproachDistance(2000)).toEqual({ value: '2.0', unit: 'kilometres' });
    expect(describeApproachDistance(1449)).toEqual({ value: '1.4', unit: 'kilometres' });
    expect(describeApproachDistance(1000)).toEqual({ value: '1.0', unit: 'kilometres' });
  });

  it('shows metres in tens below 1 kilometre, down to 0', () => {
    expect(describeApproachDistance(999)).toEqual({ value: '1.0', unit: 'kilometres' });
    expect(describeApproachDistance(994)).toEqual({ value: '990', unit: 'metres' });
    expect(describeApproachDistance(536)).toEqual({ value: '540', unit: 'metres' });
    expect(describeApproachDistance(4)).toEqual({ value: '0', unit: 'metres' });
    expect(describeApproachDistance(0)).toEqual({ value: '0', unit: 'metres' });
  });
});
