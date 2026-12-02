import { z } from 'zod';
import { cabins } from '@/config/cabins';

const missionsResponseSchema = z.object({
  missions: z.array(
    z.object({
      id: z.string(),
      departsOn: z.iso.date(),
      returnsOn: z.iso.date(),
      cabins: z.array(
        z.object({
          id: z.enum(cabins.map(({ id }) => id)),
          availableUnits: z.number().int().nonnegative(),
        }),
      ),
    }),
  ),
});

export type Mission = z.output<typeof missionsResponseSchema>['missions'][number];

export const requestTimeoutMilliseconds = 15_000;

export async function fetchMissions(): Promise<Mission[]> {
  const response = await fetch('/api/missions', {
    cache: 'no-store',
    signal: AbortSignal.timeout(requestTimeoutMilliseconds),
  });
  if (!response.ok) {
    throw new Error(`Missions request failed with status ${response.status}`);
  }
  return missionsResponseSchema.parse(await response.json()).missions;
}
