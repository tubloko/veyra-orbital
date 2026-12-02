import { asc, eq } from 'drizzle-orm';
import { cabins, type CabinId } from '@/config/cabins';
import type { Database } from '@/db/client';
import { missionCabinsTable, missionsTable } from '@/db/schema';

export type MissionAvailability = {
  id: string;
  departsOn: string;
  returnsOn: string;
  cabins: { id: CabinId; availableUnits: number }[];
};

export async function listMissions(database: Database): Promise<MissionAvailability[]> {
  const rows = await database
    .select({
      id: missionsTable.id,
      departsOn: missionsTable.departsOn,
      returnsOn: missionsTable.returnsOn,
      cabinId: missionCabinsTable.cabinId,
      availableUnits: missionCabinsTable.availableUnits,
    })
    .from(missionsTable)
    .innerJoin(missionCabinsTable, eq(missionCabinsTable.missionId, missionsTable.id))
    .orderBy(asc(missionsTable.departsOn), asc(missionsTable.id));

  const missionsById = new Map<string, MissionAvailability>();
  const unitsByMissionAndCabin = new Map<string, number>();
  for (const { id, departsOn, returnsOn, cabinId, availableUnits } of rows) {
    if (!missionsById.has(id)) {
      missionsById.set(id, { id, departsOn, returnsOn, cabins: [] });
    }
    unitsByMissionAndCabin.set(`${id}/${cabinId}`, availableUnits);
  }

  return [...missionsById.values()].map((mission) => ({
    ...mission,
    cabins: cabins.flatMap(({ id }) => {
      const availableUnits = unitsByMissionAndCabin.get(`${mission.id}/${id}`);
      return availableUnits === undefined ? [] : [{ id, availableUnits }];
    }),
  }));
}
