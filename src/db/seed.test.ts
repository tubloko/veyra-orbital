import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { cabins } from '@/config/cabins';
import { missions } from '@/config/missions';
import { createTestDatabase } from './create-test-database';
import { seedMissions } from './seed';
import { missionCabinsTable, missionsTable } from './schema';

describe('seedMissions', () => {
  it('stores every configured mission with every cabin and its initial units', async () => {
    const database = await createTestDatabase();

    await seedMissions(database);

    expect(await database.select().from(missionsTable)).toHaveLength(missions.length);
    const rows = await database.select().from(missionCabinsTable);
    expect(rows).toHaveLength(missions.length * cabins.length);
    for (const mission of missions) {
      for (const cabin of cabins) {
        expect(rows).toContainEqual({
          missionId: mission.id,
          cabinId: cabin.id,
          availableUnits: mission.initialUnits[cabin.id],
        });
      }
    }
  });

  it('does not restore availability that has been used when it runs again', async () => {
    const database = await createTestDatabase();
    await seedMissions(database);
    await database
      .update(missionCabinsTable)
      .set({ availableUnits: 0 })
      .where(eq(missionCabinsTable.missionId, 'vo-02'));

    await seedMissions(database);

    const rows = await database
      .select()
      .from(missionCabinsTable)
      .where(eq(missionCabinsTable.missionId, 'vo-02'));
    expect(rows.map((row) => row.availableUnits)).toEqual([0, 0, 0]);
    expect(await database.select().from(missionsTable)).toHaveLength(missions.length);
  });
});
