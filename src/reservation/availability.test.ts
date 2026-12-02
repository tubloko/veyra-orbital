import { describe, expect, it } from 'vitest';
import {
  describeCabinAvailability,
  describeMissionAvailability,
  findNextDeparture,
  reconcileWithMissions,
} from './availability';
import type { Mission } from './missions-client';

function createMission(id: string, solo: number, pair: number, suite: number): Mission {
  return {
    id,
    departsOn: `2031-0${id.slice(-1)}-01`,
    returnsOn: `2031-0${id.slice(-1)}-08`,
    cabins: [
      { id: 'solo', availableUnits: solo },
      { id: 'pair', availableUnits: pair },
      { id: 'suite', availableUnits: suite },
    ],
  };
}

const bookedMission = createMission('vo-1', 0, 0, 0);
const plentifulMission = createMission('vo-3', 3, 1, 0);
const missions = [bookedMission, createMission('vo-2', 0, 1, 2), plentifulMission];

describe('describing availability', () => {
  it('names sold out, the last unit and the count', () => {
    expect(describeCabinAvailability(0)).toBe('Sold out');
    expect(describeCabinAvailability(1)).toBe('Last one');
    expect(describeCabinAvailability(4)).toBe('4 left');
  });

  it('counts the cabins left on a departure', () => {
    expect(describeMissionAvailability(bookedMission)).toBe('Fully booked');
    expect(describeMissionAvailability(createMission('vo-4', 0, 1, 0))).toBe('Last cabin');
    expect(describeMissionAvailability(plentifulMission)).toBe('4 cabins left');
  });
});

describe('findNextDeparture', () => {
  it('finds the next departure that has the cabin', () => {
    expect(findNextDeparture(missions, 'vo-1', 'solo')?.id).toBe('vo-3');
    expect(findNextDeparture(missions, 'vo-2', 'suite')).toBeUndefined();
    expect(findNextDeparture(missions, 'vo-2', 'solo')?.id).toBe('vo-3');
  });
});

describe('reconcileWithMissions', () => {
  it('keeps answers that are still available', () => {
    const progress = { missionId: 'vo-2', cabinId: 'suite' as const };
    expect(reconcileWithMissions(progress, missions)).toEqual({ progress });
  });

  it('drops a cabin that is sold out on the chosen departure', () => {
    const result = reconcileWithMissions({ missionId: 'vo-2', cabinId: 'solo' }, missions);
    expect(result).toEqual({ progress: { missionId: 'vo-2' }, soldOutCabinId: 'solo' });
  });

  it('drops a departure that is fully booked or unknown, and keeps the cabin', () => {
    expect(
      reconcileWithMissions({ missionId: 'vo-1', cabinId: 'solo' }, missions).progress,
    ).toEqual({
      cabinId: 'solo',
    });
    expect(reconcileWithMissions({ missionId: 'vo-9' }, missions).progress).toEqual({});
  });

  it('leaves a cabin without a departure alone', () => {
    const progress = { cabinId: 'solo' as const };
    expect(reconcileWithMissions(progress, missions)).toEqual({ progress });
  });
});
