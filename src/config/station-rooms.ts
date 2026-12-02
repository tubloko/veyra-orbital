import type { HorizonPresetName } from '@/horizon/horizon-presets';
import { cabins, type CabinId } from './cabins';

export type StationRoomId = 'wake' | 'nadir' | 'prograde' | 'table' | 'cupola';

type RoomFact = {
  term: string;
  value: string;
};

export type StationRoom = {
  id: StationRoomId;
  name: string;
  kind: string;
  facing: string;
  description: string;
  facts: readonly RoomFact[];
  windowView: HorizonPresetName | null;
  cabinId: CabinId | null;
};

function describeCabin(cabinId: CabinId) {
  const cabin = cabins.find(({ id }) => id === cabinId);
  if (cabin === undefined) {
    throw new Error(`No cabin has the id "${cabinId}".`);
  }
  const { name, kind, facing, description } = cabin;
  return { name, kind, facing, description, cabinId };
}

export const stationRooms: readonly StationRoom[] = [
  {
    id: 'wake',
    ...describeCabin('solo'),
    facts: [
      { term: 'Sleeps', value: 'One' },
      { term: 'Volume', value: '11 cubic metres' },
      { term: 'Window', value: '0.9 metres, facing back along the orbit' },
    ],
    windowView: 'wakeWindow',
  },
  {
    id: 'nadir',
    ...describeCabin('pair'),
    facts: [
      { term: 'Sleeps', value: 'Two' },
      { term: 'Volume', value: '19 cubic metres' },
      { term: 'Window', value: '1.2 metres, facing the Earth' },
    ],
    windowView: 'nadirWindow',
  },
  {
    id: 'prograde',
    ...describeCabin('suite'),
    facts: [
      { term: 'Sleeps', value: 'Two, in a separate berth' },
      { term: 'Volume', value: '31 cubic metres' },
      { term: 'Window', value: '1.6 metres, facing the direction of travel' },
    ],
    windowView: 'progradeWindow',
  },
  {
    id: 'table',
    name: 'The Table',
    kind: 'Shared by everyone',
    facing: 'The middle of the station',
    description:
      'One table, nine seats, three meals a day cooked on board. Guests and crew eat together. Dinner is timed to end at a sunset.',
    facts: [
      { term: 'Seats', value: 'Seven guests, two crew' },
      { term: 'Open', value: 'All hours' },
    ],
    windowView: null,
    cabinId: null,
  },
  {
    id: 'cupola',
    name: 'The Cupola',
    kind: 'Shared by everyone',
    facing: 'Down, at the Earth',
    description:
      'A dome of seven panes, 2.9 metres across. There is room for four people to float in it. Most guests spend their first night here.',
    facts: [
      { term: 'Glass', value: 'Seven panes, 2.9 metres across' },
      { term: 'Open', value: 'All hours' },
    ],
    windowView: 'cupolaWindow',
    cabinId: null,
  },
];
