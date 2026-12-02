import type { HorizonPresetName } from '@/horizon/horizon-presets';

export const stationRows = [
  {
    id: 'cabin',
    name: 'Your cabin',
    description:
      'Three cabins, each with its own window and its own direction. Wake looks back along the orbit, Nadir looks down at the Earth, Prograde looks forward into the sunrise.',
    preset: 'stationRowCabin',
  },
  {
    id: 'view',
    name: 'The view',
    description:
      'From 420 kilometres the Earth is an edge of light. The station moves at 7.7 kilometres a second and the sun crosses that edge sixteen times a day. You will not feel the speed.',
    preset: 'stationRowView',
  },
  {
    id: 'day',
    name: 'The day',
    description:
      'Meals are at The Table, where every guest sits. The Cupola is open at any hour. On a Walker mission you also go outside once, tethered, for forty minutes.',
    preset: 'stationRowDay',
  },
] as const satisfies readonly {
  id: string;
  name: string;
  description: string;
  preset: HorizonPresetName;
}[];
