import {
  interpretReservationResponse,
  type SubmissionOutcome,
} from './interpret-reservation-response';
import { requestTimeoutMilliseconds } from './missions-client';

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

export async function submitReservation(request: unknown): Promise<SubmissionOutcome> {
  try {
    const response = await fetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(requestTimeoutMilliseconds),
    });
    return interpretReservationResponse(response.status, await readJson(response));
  } catch {
    return { kind: 'request_failed' };
  }
}
