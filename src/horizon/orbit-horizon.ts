import { clamp, easeOutCubic, mix, smoothstep } from './horizon-math';
import { grazingLight, type HorizonParameters } from './horizon-parameters';

type OrbitHorizonInput = {
  aspectRatio: number;
  sunriseProgress: number;
  sunLift: number;
  surfaceTime: number;
};

const orbitAtmosphereHeight = 0.034;
const sunElevationAboveLimb = 0.006;
const portraitAspectRatio = 0.8;

export function orbitLimbRadius(aspectRatio: number): number {
  return clamp(1.9 * aspectRatio + 0.2, 0.9, 3.4);
}

export function describeOrbitHorizon({
  aspectRatio,
  sunriseProgress,
  sunLift,
  surfaceTime,
}: OrbitHorizonInput): HorizonParameters {
  const limbRadius = orbitLimbRadius(aspectRatio);
  const limbTop = aspectRatio < portraitAspectRatio ? -0.27 : -0.18;
  const crest = smoothstep(0.35, 1, sunriseProgress);
  const sunAzimuth = (-0.07 * Math.min(aspectRatio, 1.8)) / limbRadius;
  return {
    limbCenter: [aspectRatio * 0.24, limbTop - limbRadius],
    limbRadius,
    atmosphereHeight: orbitAtmosphereHeight,
    glowSpread: mix(0.03, 0.2 + 0.24 * Math.min(aspectRatio, 1.8), easeOutCubic(sunriseProgress)),
    glowIntensity: smoothstep(0, 0.45, sunriseProgress),
    sunAzimuth,
    sunElevation: mix(-0.035, sunElevationAboveLimb, crest) + sunLift * 0.05,
    lightDirection: grazingLight(sunAzimuth, 0.02 + 0.3 * crest + sunLift * 0.25),
    surfaceTime,
  };
}
