import type { CabinId } from './cabins';
import { reserveLink } from './navigation';

export const stationSectionId = 'station';

export const stationCopy = {
  label: 'The station',
  title: 'Four cabins, one table, one very large window.',
  hint: 'Drag to turn the station. Choose a room to look out of its window.',
  viewportLabel:
    'Model of Veyra Station. Arrow keys turn it. The rooms are listed after the model.',
  roomListLabel: 'Rooms on the station',
  loading: 'Loading the station…',
  approachUnits: { kilometres: 'kilometres', metres: 'metres' },
  unavailable: 'The 3D model could not load. Every room is still listed here.',
  reserveAction: (roomName: string) => `Reserve ${roomName}`,
  reserveHref: (cabinId: CabinId) => `${reserveLink.href}?cabin=${cabinId}`,
} as const;
