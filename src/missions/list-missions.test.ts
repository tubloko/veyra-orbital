import { afterEach, describe, expect, it } from 'vitest';
import { cabins } from '@/config/cabins';
import { missions } from '@/config/missions';
import { createTestDatabase } from '@/db/create-test-database';
import { missionCabinsTable, missionsTable } from '@/db/schema';
import { seedMissions } from '@/db/seed';
import { listMissions } from './list-missions';

describe('listMissions', () => {
  const originalTimeZone = process.env.TZ;

  afterEach(() => {
    if (originalTimeZone === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = originalTimeZone;
    }
  });

  it('lists missions by departure with every cabin in configuration order, sold out included', async () => {
    const database = await createTestDatabase();
    await database.insert(missionsTable).values([
      { id: 'a-departs-last', departsOn: '2031-06-20', returnsOn: '2031-06-27' },
      { id: 'b-departs-first', departsOn: '2031-03-21', returnsOn: '2031-03-28' },
    ]);
    await database.insert(missionCabinsTable).values([
      { missionId: 'a-departs-last', cabinId: 'suite', availableUnits: 1 },
      { missionId: 'a-departs-last', cabinId: 'solo', availableUnits: 2 },
      { missionId: 'a-departs-last', cabinId: 'pair', availableUnits: 0 },
      { missionId: 'b-departs-first', cabinId: 'pair', availableUnits: 1 },
      { missionId: 'b-departs-first', cabinId: 'suite', availableUnits: 0 },
      { missionId: 'b-departs-first', cabinId: 'solo', availableUnits: 0 },
    ]);

    const result = await listMissions(database);

    expect(result.map((mission) => mission.id)).toEqual(['b-departs-first', 'a-departs-last']);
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

  it.each(['Pacific/Auckland', 'America/Los_Angeles'])(
    'returns dates exactly as configured in the %s time zone',
    async (timeZone) => {
      process.env.TZ = timeZone;
      const database = await createTestDatabase();
      await seedMissions(database);

      const result = await listMissions(database);

      expect(result.map(({ id, departsOn, returnsOn }) => ({ id, departsOn, returnsOn }))).toEqual(
        missions.map(({ id, departsOn, returnsOn }) => ({ id, departsOn, returnsOn })),
      );
      expect(result.every((mission) => mission.cabins.length === cabins.length)).toBe(true);
    },
  );
});
