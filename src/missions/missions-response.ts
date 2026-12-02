import { internalErrorResponse, jsonResponse } from '@/api/api-response';
import type { MissionAvailability } from './list-missions';

export async function createMissionsResponse(
  queryMissions: () => Promise<MissionAvailability[]>,
): Promise<Response> {
  try {
    return jsonResponse({ missions: await queryMissions() });
  } catch (error) {
    return internalErrorResponse(
      'Failed to load missions',
      error,
      'Missions are unavailable right now. Please try again in a moment.',
    );
  }
}
