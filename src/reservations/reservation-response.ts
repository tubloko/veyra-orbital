import { errorResponse, internalErrorResponse, jsonResponse } from '@/api/api-response';
import { parseReservationRequest, type ReservationDetails } from './reservation-schema';
import type { StoreReservationResult } from './store-reservation';

function isJsonObject(body: unknown): boolean {
  return typeof body === 'object' && body !== null && !Array.isArray(body);
}

function createStoreResultResponse(result: StoreReservationResult): Response {
  switch (result.status) {
    case 'stored':
    case 'repeated':
      return jsonResponse(
        { reservation: result.reservation },
        result.status === 'stored' ? 201 : 200,
      );
    case 'unknown_mission':
      return errorResponse(400, 'validation_error', 'Some details need attention.', {
        missionId: 'This mission does not exist.',
      });
    case 'cabin_unavailable':
      return errorResponse(
        409,
        'cabin_unavailable',
        'This cabin is no longer available on the chosen mission.',
      );
    case 'submission_conflict':
      return errorResponse(
        409,
        'submission_conflict',
        'This reservation attempt was already used with different details. Start a new reservation.',
      );
  }
}

export async function createReservationResponse(
  request: Request,
  storeReservation: (details: ReservationDetails) => Promise<StoreReservationResult>,
): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, 'invalid_request', 'The request body must be valid JSON.');
  }
  if (!isJsonObject(body)) {
    return errorResponse(400, 'invalid_request', 'The request body must be a JSON object.');
  }

  const parsed = parseReservationRequest(body);
  if (!parsed.success) {
    return errorResponse(400, 'validation_error', 'Some details need attention.', parsed.fields);
  }

  try {
    return createStoreResultResponse(await storeReservation(parsed.details));
  } catch (error) {
    return internalErrorResponse(
      'Failed to store reservation',
      error,
      'We could not save your reservation. Please try again in a moment.',
    );
  }
}
