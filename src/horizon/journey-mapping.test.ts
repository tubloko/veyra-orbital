import { describe, expect, it } from 'vitest';
import { describeJourneyHorizon, mapJourneyProgress } from './journey-mapping';
import { describeOrbitHorizon } from './orbit-horizon';

const aspectRatio = 16 / 9;
const orbit = describeOrbitHorizon({ aspectRatio, sunriseProgress: 1, sunLift: 0, surfaceTime: 0 });

function horizonAtClimb(climb: number) {
  return describeJourneyHorizon({ aspectRatio, climb });
}

describe('mapJourneyProgress', () => {
  it('climbs over the first 90% of the section and then holds', () => {
    expect(mapJourneyProgress(0).climb).toBe(0);
    expect(mapJourneyProgress(0.45).climb).toBeCloseTo(0.5);
    expect(mapJourneyProgress(0.9).climb).toBe(1);
    expect(mapJourneyProgress(1).climb).toBe(1);
  });

  it('shows the altitude as 420 times the climb to the power 1.9', () => {
    expect(mapJourneyProgress(0).altitudeKilometres).toBe(0);
    expect(mapJourneyProgress(0.45).altitudeKilometres).toBeCloseTo(420 * 0.5 ** 1.9);
    expect(mapJourneyProgress(0.9).altitudeKilometres).toBe(420);
    expect(mapJourneyProgress(1).altitudeKilometres).toBe(420);
  });

  it('shows the three captions at 0 to 0.27, 0.35 to 0.62 and 0.70 to 1', () => {
    const expectVisibility = (progress: number, expected: number[]) => {
      const visibility = mapJourneyProgress(progress).captionVisibility;
      expected.forEach((value, index) => expect(visibility[index]).toBeCloseTo(value));
    };

    expectVisibility(0, [1, 0, 0]);
    expectVisibility(0.2, [1, 0, 0]);
    expectVisibility(0.31, [0, 0, 0]);
    expectVisibility(0.5, [0, 1, 0]);
    expectVisibility(0.66, [0, 0, 0]);
    expectVisibility(0.8, [0, 0, 1]);
    expectVisibility(1, [0, 0, 1]);
  });

  it('lights the first sunrise only after 93% of the section', () => {
    expect(mapJourneyProgress(0.5).isFirstSunriseLit).toBe(false);
    expect(mapJourneyProgress(0.93).isFirstSunriseLit).toBe(false);
    expect(mapJourneyProgress(0.94).isFirstSunriseLit).toBe(true);
    expect(mapJourneyProgress(1).isFirstSunriseLit).toBe(true);
  });

  it('cross-fades a caption around its edges', () => {
    const [leaving] = mapJourneyProgress(0.27).captionVisibility;

    expect(leaving).toBeGreaterThan(0);
    expect(leaving).toBeLessThan(1);
  });
});

describe('describeJourneyHorizon', () => {
  it('starts as a flat horizon on the ground', () => {
    const launch = horizonAtClimb(0);

    expect(launch.limbRadius).toBeCloseTo(70);
    expect(launch.atmosphereHeight).toBeCloseTo(0.4);
    expect(launch.glowSpread).toBeCloseTo(1.5);
    expect(launch.glowIntensity).toBeCloseTo(0.6);
  });

  it('ends at the orbit view', () => {
    const arrival = horizonAtClimb(1);

    expect(arrival.limbRadius).toBeCloseTo(orbit.limbRadius);
    expect(arrival.limbCenter[0]).toBeCloseTo(orbit.limbCenter[0]);
    expect(arrival.limbCenter[1]).toBeCloseTo(orbit.limbCenter[1]);
    expect(arrival.atmosphereHeight).toBeCloseTo(orbit.atmosphereHeight);
    expect(arrival.glowSpread).toBeCloseTo(orbit.glowSpread);
    expect(arrival.glowIntensity).toBeCloseTo(1);
    expect(arrival.sunElevation).toBeCloseTo(orbit.sunElevation);
  });

  it('bends the horizon with the climb to the power 2.2', () => {
    const climb = 0.5;
    const curvature = 1 / 70 + (1 / orbit.limbRadius - 1 / 70) * climb ** 2.2;

    expect(horizonAtClimb(climb).limbRadius).toBeCloseTo(1 / curvature);
  });

  it('thins the atmosphere logarithmically', () => {
    const quarter = horizonAtClimb(0.25).atmosphereHeight;
    const half = horizonAtClimb(0.5).atmosphereHeight;

    expect(quarter).toBeLessThan(0.4);
    expect(half).toBeLessThan(quarter);
    expect(half).toBeGreaterThan(orbit.atmosphereHeight);
  });

  it('keeps the sun at -0.09 until the last 20% of the climb', () => {
    expect(horizonAtClimb(0).sunElevation).toBeCloseTo(-0.09);
    expect(horizonAtClimb(0.8).sunElevation).toBeCloseTo(-0.09);
    expect(horizonAtClimb(0.9).sunElevation).toBeGreaterThan(-0.09);
  });
});
