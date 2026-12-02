import { logServerError } from '@/logging/log-server-error';
import type { MissionAvailability } from './list-missions';

const headers = { 'Cache-Control': 'no-store' };

export async function createMissionsResponse(
  queryMissions: () => Promise<MissionAvailability[]>,
): Promise<Response> {
  try {
    return Response.json({ missions: await queryMissions() }, { headers });
  } catch (error) {
    logServerError('Failed to load missions', error);
    return Response.json(
      {
        error: {
          code: 'internal_error',
          message: 'Missions are unavailable right now. Please try again in a moment.',
        },
      },
      { status: 500, headers },
    );
  }
}
