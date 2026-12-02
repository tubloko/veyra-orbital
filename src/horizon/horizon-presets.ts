import {
  grazingLight,
  normalizeDirection,
  type HorizonParameters,
  type HorizonPreset,
} from './horizon-parameters';
import { describeJourneyHorizon } from './journey-mapping';
import { describeOrbitHorizon, orbitLimbRadius } from './orbit-horizon';

const progradeWindow: HorizonParameters = {
  limbCenter: [0.1, -0.16 - 1.5],
  limbRadius: 1.5,
  atmosphereHeight: 0.05,
  glowSpread: 0.5,
  glowIntensity: 1,
  sunAzimuth: -0.06,
  sunElevation: 0.012,
  lightDirection: grazingLight(-0.06, 0.34),
  surfaceTime: 2.1,
};

const wakeWindow: HorizonParameters = {
  limbCenter: [-0.12, -0.1 - 1.5],
  limbRadius: 1.5,
  atmosphereHeight: 0.06,
  glowSpread: 0.3,
  glowIntensity: 0.9,
  sunAzimuth: 0.1,
  sunElevation: -0.05,
  lightDirection: grazingLight(0.1, 0),
  surfaceTime: 3.4,
};

const nadirWindow: HorizonParameters = {
  limbCenter: [0.15, -0.1],
  limbRadius: 0.95,
  atmosphereHeight: 0.04,
  glowSpread: 3,
  glowIntensity: 0.6,
  sunAzimuth: 0.5,
  sunElevation: 0.3,
  lightDirection: normalizeDirection(0.45, 0.4, 0.8),
  surfaceTime: 5.2,
};

const cupolaWindow: HorizonParameters = {
  limbCenter: [0, -0.62],
  limbRadius: 0.74,
  atmosphereHeight: 0.028,
  glowSpread: 3,
  glowIntensity: 0.55,
  sunAzimuth: 0.9,
  sunElevation: 0.4,
  lightDirection: normalizeDirection(0.55, 0.6, 0.5),
  surfaceTime: 4.1,
};

/*
 * A window view is composed for a square frame. A wider frame widens the limb with it and keeps
 * the top of the limb where it was, so the light and the colour of the view stay the same.
 */
function reframeWindowView(view: HorizonParameters): HorizonPreset {
  return (aspectRatio) => {
    const widening = Math.max(aspectRatio, 1);
    const limbTop = view.limbCenter[1] + view.limbRadius;
    const limbRadius = view.limbRadius * widening;
    return {
      ...view,
      limbCenter: [view.limbCenter[0] * widening, limbTop - limbRadius],
      limbRadius,
      glowSpread: view.glowSpread * widening,
    };
  };
}

function describeStationBackdrop(aspectRatio: number): HorizonParameters {
  const limbRadius = orbitLimbRadius(aspectRatio) * 1.5;
  const sunAzimuth = (-aspectRatio * 0.62) / limbRadius;
  return {
    limbCenter: [aspectRatio * 0.1, -0.37 - limbRadius],
    limbRadius,
    atmosphereHeight: 0.03,
    glowSpread: 0.34 * Math.min(aspectRatio, 1.8),
    glowIntensity: 0.9,
    sunAzimuth,
    sunElevation: -0.02,
    lightDirection: grazingLight(sunAzimuth, 0.1),
    surfaceTime: 1.3,
  };
}

export const horizonPresets = {
  orbit: (aspectRatio) =>
    describeOrbitHorizon({ aspectRatio, sunriseProgress: 1, sunLift: 0, surfaceTime: 0 }),
  progradeWindow: () => progradeWindow,
  nadirWindow: () => nadirWindow,
  wakeWindow: () => wakeWindow,
  cupolaWindow: () => cupolaWindow,
  stationBackdrop: describeStationBackdrop,
  stationRowCabin: reframeWindowView(progradeWindow),
  stationRowView: reframeWindowView(cupolaWindow),
  stationRowDay: reframeWindowView(wakeWindow),
  journeyLaunch: (aspectRatio) => describeJourneyHorizon({ aspectRatio, climb: 0 }),
  journeyMinuteThree: (aspectRatio) => describeJourneyHorizon({ aspectRatio, climb: 0.5 }),
  journeyOrbit: (aspectRatio) => describeJourneyHorizon({ aspectRatio, climb: 1 }),
} satisfies Record<string, HorizonPreset>;

export type HorizonPresetName = keyof typeof horizonPresets;
