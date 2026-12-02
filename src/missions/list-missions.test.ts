import { describe, expect, it } from 'vitest';
import { cabins } from '@/config/cabins';
import { missions } from '@/config/missions';
import { createTestDatabase } from '@/db/create-test-database';
import { missionCabinsTable, missionsTable } from '@/db/schema';
import { seedMissions } from '@/db/seed';
import { listMissions } from './list-missions';

describe('listMissions', () => {
  it('lists missions by departure with every cabin in configuration order, sold out included', async () => {
    const database = await createTestDatabase();
    await database.insert(missionsTable).values([
      { id: 'later', departsOn: '2031-06-20', returnsOn: '2031-06-27' },
      { id: 'earlier', departsOn: '2031-03-21', returnsOn: '2031-03-28' },
    ]);
    await database.insert(missionCabinsTable).values([
      { missionId: 'later', cabinId: 'suite', availableUnits: 1 },
      { missionId: 'later', cabinId: 'solo', availableUnits: 2 },
      { missionId: 'later', cabinId: 'pair', availableUnits: 0 },
      { missionId: 'earlier', cabinId: 'pair', availableUnits: 1 },
      { missionId: 'earlier', cabinId: 'suite', availableUnits: 0 },
      { missionId: 'earlier', cabinId: 'solo', availableUnits: 0 },
    ]);

    const result = await listMissions(database);

    expect(result.map((mission) => mission.id)).toEqual(['earlier', 'later']);
    expect(result[0]?.cabins).toEqual([
      { id: 'solo', availableUnits: 0 },
      { id: 'pair', availableUnits: 1 },
      { id: 'suite', availableUnits: 0 },
    ]);
    expect(result[1]?.cabins).toEqual([
      { id: 'solo', availableUnits: 2 },
      { id: 'pair', availableUnits: 0 },
      { id: 'suite', availableUnits: 1 },
    ]);
  });

  it('returns dates exactly as configured', async () => {
    const database = await createTestDatabase();
    await seedMissions(database);

    const result = await listMissions(database);

    expect(result.map(({ id, departsOn, returnsOn }) => ({ id, departsOn, returnsOn }))).toEqual(
      missions.map(({ id, departsOn, returnsOn }) => ({ id, departsOn, returnsOn })),
    );
    expect(result.every((mission) => mission.cabins.length === cabins.length)).toBe(true);
  });
});
