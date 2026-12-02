import type { HorizonPresetName } from '@/horizon/horizon-presets';

type CoverStillEntry = {
  climb: number;
  preset: HorizonPresetName;
};

export const coverStills = [
  { climb: 0, preset: 'journeyLaunch' },
  { climb: 0.5, preset: 'journeyMinuteThree' },
  { climb: 1, preset: 'journeyOrbit' },
] as const satisfies readonly CoverStillEntry[];

type CoverStillChoice = (typeof coverStills)[number];

export type CoverStill = CoverStillChoice['preset'];

/*
 * The stills that show the scene while its live canvas is not drawing: before and after the pin,
 * and for the frames of a hand-over. Each preset is the journey mapping at that climb.
 */
export function chooseCoverStill(climb: number): CoverStill {
  const distance = (still: CoverStillChoice) => Math.abs(still.climb - climb);
  const [first, ...rest] = coverStills;
  return rest.reduce<CoverStillChoice>(
    (nearest, still) => (distance(still) < distance(nearest) ? still : nearest),
    first,
  ).preset;
}
