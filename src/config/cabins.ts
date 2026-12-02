export const cabins = [
  { id: 'solo', maximumOccupancy: 1 },
  { id: 'pair', maximumOccupancy: 2 },
  { id: 'suite', maximumOccupancy: 2 },
] as const;

export type CabinId = (typeof cabins)[number]['id'];
