import type { HorizonPresetName } from '@/horizon/horizon-presets';

export const stationRows = [
  {
    id: 'cabin',
    name: 'Your cabin',
    description:
      'Four cabins, three directions. Wake looks back along the orbit, Nadir down at the Earth, Prograde forward into the sunrise.',
    preset: 'stationRowCabin',
  },
  {
    id: 'view',
    name: 'The view',
    description:
      'The Earth is an edge of light, 420 kilometres down. The sun rises over it sixteen times a day. You will not feel the speed.',
    preset: 'stationRowView',
  },
  {
    id: 'day',
    name: 'The day',
    description:
      'Meals are at The Table, where every guest sits. The Cupola is open at any hour. As a Walker, you also go outside once, tethered, for forty minutes.',
    preset: 'stationRowDay',
  },
] as const satisfies readonly {
  id: string;
  name: string;
  description: string;
  preset: HorizonPresetName;
}[];
