import { clamp } from './horizon-math';
import { describeOrbitHorizon } from './orbit-horizon';

type HeroSunriseInput = {
  elapsedMilliseconds: number;
  durationMilliseconds: number;
};

type HeroSunrise = {
  sunriseProgress: number;
  isFirstSunriseLit: boolean;
};

// Tick 001 lights at 2160 ms of the 3000 ms sunrise, as the sun clears the limb.
const firstSunriseLightsAt = 0.72;

export function describeHeroSunrise({
  elapsedMilliseconds,
  durationMilliseconds,
}: HeroSunriseInput): HeroSunrise {
  return {
    sunriseProgress: clamp(elapsedMilliseconds / durationMilliseconds, 0, 1),
    isFirstSunriseLit: elapsedMilliseconds >= durationMilliseconds * firstSunriseLightsAt,
  };
}

export const describeHeroHorizon = describeOrbitHorizon;
