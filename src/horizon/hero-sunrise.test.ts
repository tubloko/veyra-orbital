import { describe, expect, it } from 'vitest';
import { describeHeroHorizon, describeHeroSunrise } from './hero-sunrise';

const durationMilliseconds = 3000;

function sunriseAt(elapsedMilliseconds: number) {
  return describeHeroSunrise({ elapsedMilliseconds, durationMilliseconds });
}

function horizonAt(elapsedMilliseconds: number, sunLift = 0) {
  return describeHeroHorizon({
    aspectRatio: 16 / 9,
    sunriseProgress: sunriseAt(elapsedMilliseconds).sunriseProgress,
    sunLift,
    surfaceTime: 0,
  });
}

describe('describeHeroSunrise', () => {
  it('runs from 0 to 1 over the sunrise duration and then holds', () => {
    expect(sunriseAt(0).sunriseProgress).toBe(0);
    expect(sunriseAt(1500).sunriseProgress).toBe(0.5);
    expect(sunriseAt(3000).sunriseProgress).toBe(1);
    expect(sunriseAt(60_000).sunriseProgress).toBe(1);
  });

  it('lights tick 001 at 2160 ms', () => {
    expect(sunriseAt(0).millisecondsUntilFirstSunrise).toBe(2160);
    expect(sunriseAt(2159).millisecondsUntilFirstSunrise).toBe(1);
    expect(sunriseAt(2160).millisecondsUntilFirstSunrise).toBe(0);
    expect(sunriseAt(9000).millisecondsUntilFirstSunrise).toBe(0);
  });

  it('scales the moment tick 001 lights with the duration', () => {
    expect(
      describeHeroSunrise({ elapsedMilliseconds: 0, durationMilliseconds: 1500 })
        .millisecondsUntilFirstSunrise,
    ).toBe(1080);
    expect(
      describeHeroSunrise({ elapsedMilliseconds: 1080, durationMilliseconds: 1500 })
        .millisecondsUntilFirstSunrise,
    ).toBe(0);
  });
});

describe('describeHeroHorizon', () => {
  it('starts dark with the sun below the limb and the glow a hairline', () => {
    const start = horizonAt(0);

    expect(start.glowIntensity).toBe(0);
    expect(start.sunElevation).toBeLessThan(0);
    expect(start.glowSpread).toBeCloseTo(0.03);
  });

  it('spreads the glow along the limb before the sun crests', () => {
    expect(horizonAt(600).glowSpread).toBeGreaterThan(horizonAt(0).glowSpread);
    expect(horizonAt(600).glowIntensity).toBeGreaterThan(0);
  });

  it('keeps the sun still until 1050 ms, then crests it until 3000 ms', () => {
    expect(horizonAt(1000).sunElevation).toBe(horizonAt(0).sunElevation);
    expect(horizonAt(1050).sunElevation).toBe(horizonAt(0).sunElevation);
    expect(horizonAt(1100).sunElevation).toBeGreaterThan(horizonAt(1050).sunElevation);
    expect(horizonAt(2500).sunElevation).toBeLessThan(horizonAt(3000).sunElevation);
    expect(horizonAt(3000).sunElevation).toBe(horizonAt(9000).sunElevation);
  });

  it('ends at the orbit view with the sun 0.006 above the limb', () => {
    const end = horizonAt(3000);

    expect(end.sunElevation).toBeCloseTo(0.006);
    expect(end.glowIntensity).toBe(1);
    expect(end.atmosphereHeight).toBe(0.034);
  });

  it('lifts the sun while scrolling', () => {
    expect(horizonAt(3000, 0.5).sunElevation).toBeGreaterThan(horizonAt(3000).sunElevation);
    expect(horizonAt(3000, 1).sunElevation).toBeGreaterThan(horizonAt(3000, 0.5).sunElevation);
  });

  it('frames the limb as in orbit, peaking right of centre', () => {
    const end = horizonAt(3000);
    const aspectRatio = 16 / 9;
    const limbRadius = Math.min(1.9 * aspectRatio + 0.2, 3.4);

    expect(end.limbRadius).toBeCloseTo(limbRadius);
    expect(end.limbCenter[0]).toBeCloseTo(0.24 * aspectRatio);
    expect(end.limbCenter[1] + end.limbRadius).toBeCloseTo(-0.18);
  });
});
