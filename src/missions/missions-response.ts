import type { MissionAvailability } from './list-missions';

export async function createMissionsResponse(
  queryMissions: () => Promise<MissionAvailability[]>,
): Promise<Response> {
  try {
    return Response.json({ missions: await queryMissions() });
  } catch (error) {
    // eslint-disable-next-line no-console -- the original error must reach the server log and never the visitor
    console.error('Failed to load missions', error);
    return Response.json(
      {
        error: {
          code: 'internal_error',
          message: 'Missions are unavailable right now. Please try again in a moment.',
        },
      },
      { status: 500 },
    );
  }
}
