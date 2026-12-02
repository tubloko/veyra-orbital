export const cabins = [
  {
    id: 'solo',
    maximumOccupancy: 1,
    name: 'Wake',
    kind: 'Cabin for one, two aboard',
    facing: 'Back along the orbit',
    description: 'A single berth at the rear. Every sunset, from the first red to the last.',
  },
  {
    id: 'pair',
    maximumOccupancy: 2,
    name: 'Nadir',
    kind: 'Cabin for two',
    facing: 'Down, at the Earth',
    description: 'The window is in the floor.',
  },
  {
    id: 'suite',
    maximumOccupancy: 2,
    name: 'Prograde',
    kind: 'Suite for two',
    facing: 'Forward',
    description: 'The largest cabin. Every sunrise comes straight at you.',
  },
] as const;

export type CabinId = (typeof cabins)[number]['id'];
