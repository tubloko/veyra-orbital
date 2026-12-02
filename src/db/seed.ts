import { cabins } from '@/config/cabins';
import { missions } from '@/config/missions';
import type { Database } from './client';
import { missionCabinsTable, missionsTable } from './schema';

export async function seedMissions(database: Database): Promise<void> {
  await database.transaction(async (transaction) => {
    await transaction
      .insert(missionsTable)
      .values(missions.map(({ id, departsOn, returnsOn }) => ({ id, departsOn, returnsOn })))
      .onConflictDoNothing();
    await transaction
      .insert(missionCabinsTable)
      .values(
        missions.flatMap((mission) =>
          cabins.map((cabin) => ({
            missionId: mission.id,
            cabinId: cabin.id,
            availableUnits: mission.initialUnits[cabin.id],
          })),
        ),
      )
      .onConflictDoNothing();
  });
}
