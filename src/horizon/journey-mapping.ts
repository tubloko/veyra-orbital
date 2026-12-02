import { clamp, mix, mixLogarithmic, smoothstep } from './horizon-math';
import { grazingLight, type HorizonParameters } from './horizon-parameters';
import { describeOrbitHorizon } from './orbit-horizon';

type JourneyPosition = {
  climb: number;
  altitudeKilometres: number;
  captionVisibility: readonly number[];
  isFirstSunriseLit: boolean;
};

type JourneyHorizonInput = {
  aspectRatio: number;
  climb: number;
};

const orbitAltitudeKilometres = 420;
const climbEndsAtProgress = 0.9;
const captionWindows = [
  [0, 0.27],
  [0.35, 0.62],
  [0.7, 1],
] as const;
const captionFadeHalfWidth = 0.04;
const firstSunriseAfterProgress = 0.93;
const groundCurvature = 1 / 70;

function captionVisibilityAt(progress: number, appearsAt: number, leavesAt: number): number {
  const fadeIn =
    appearsAt <= 0
      ? 1
      : smoothstep(appearsAt - captionFadeHalfWidth, appearsAt + captionFadeHalfWidth, progress);
  const fadeOut =
    leavesAt >= 1
      ? 0
      : smoothstep(leavesAt - captionFadeHalfWidth, leavesAt + captionFadeHalfWidth, progress);
  return fadeIn * (1 - fadeOut);
}

export function mapJourneyProgress(progress: number): JourneyPosition {
  const climb = clamp(progress / climbEndsAtProgress, 0, 1);
  return {
    climb,
    altitudeKilometres: orbitAltitudeKilometres * climb ** 1.9,
    captionVisibility: captionWindows.map(([appearsAt, leavesAt]) =>
      captionVisibilityAt(progress, appearsAt, leavesAt),
    ),
    isFirstSunriseLit: progress > firstSunriseAfterProgress,
  };
}

export function describeJourneyHorizon({
  aspectRatio,
  climb,
}: JourneyHorizonInput): HorizonParameters {
  const orbit = describeOrbitHorizon({
    aspectRatio,
    sunriseProgress: 1,
    sunLift: 0,
    surfaceTime: 0.4,
  });
  const curvature = mix(groundCurvature, 1 / orbit.limbRadius, climb ** 2.2);
  const limbRadius = 1 / curvature;
  const limbTop = mix(-0.2, orbit.limbCenter[1] + orbit.limbRadius, smoothstep(0, 1, climb));
  const sunAzimuth = (orbit.sunAzimuth * orbit.limbRadius) / limbRadius;
  const crest = smoothstep(0.8, 1, climb);
  return {
    limbCenter: [mix(0, orbit.limbCenter[0], climb), limbTop - limbRadius],
    limbRadius,
    atmosphereHeight: mixLogarithmic(0.4, orbit.atmosphereHeight, smoothstep(0, 0.82, climb)),
    glowSpread: mixLogarithmic(1.5, orbit.glowSpread, smoothstep(0.05, 0.9, climb)),
    glowIntensity: mix(0.6, 1, climb),
    sunAzimuth,
    sunElevation: mix(-0.09, orbit.sunElevation, crest),
    lightDirection: grazingLight(sunAzimuth, 0.32 * crest),
    surfaceTime: orbit.surfaceTime,
  };
}
