import type { CabinId } from './cabins';

type PlannedMission = {
  id: string;
  departsOn: string;
  returnsOn: string;
  initialUnits: Record<CabinId, number>;
};

export const missions: readonly PlannedMission[] = [
  {
    id: 'vo-01',
    departsOn: '2031-03-21',
    returnsOn: '2031-03-28',
    initialUnits: { solo: 0, pair: 1, suite: 0 },
  },
  {
    id: 'vo-02',
    departsOn: '2031-05-09',
    returnsOn: '2031-05-16',
    initialUnits: { solo: 1, pair: 1, suite: 1 },
  },
  {
    id: 'vo-03',
    departsOn: '2031-06-20',
    returnsOn: '2031-06-27',
    initialUnits: { solo: 2, pair: 0, suite: 1 },
  },
  {
    id: 'vo-04',
    departsOn: '2031-08-15',
    returnsOn: '2031-08-22',
    initialUnits: { solo: 2, pair: 1, suite: 1 },
  },
  {
    id: 'vo-05',
    departsOn: '2031-09-26',
    returnsOn: '2031-10-03',
    initialUnits: { solo: 2, pair: 1, suite: 1 },
  },
  {
    id: 'vo-06',
    departsOn: '2031-11-14',
    returnsOn: '2031-11-21',
    initialUnits: { solo: 2, pair: 1, suite: 1 },
  },
];
