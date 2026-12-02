import { getDatabase } from '@/db/client';
import { listMissions } from '@/missions/list-missions';
import { createMissionsResponse } from '@/missions/missions-response';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function GET(): Promise<Response> {
  return createMissionsResponse(() => listMissions(getDatabase()));
}
