import { getDatabase } from '@/db/client';
import { createReservationResponse } from '@/reservations/reservation-response';
import { storeReservation } from '@/reservations/store-reservation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function POST(request: Request): Promise<Response> {
  return createReservationResponse(request, (details) => storeReservation(getDatabase(), details));
}
