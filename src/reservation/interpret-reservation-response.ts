import { z } from 'zod';
import { cabins } from '@/config/cabins';

const reservationResponseSchema = z.object({
  reservation: z.object({
    reference: z.string(),
    missionId: z.string(),
    cabinId: z.enum(cabins.map(({ id }) => id)),
    guestCount: z.number().int(),
  }),
});

const errorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string(), z.string()).optional(),
  }),
});

export type ConfirmedReservation = z.output<typeof reservationResponseSchema>['reservation'];

export type SubmissionOutcome =
  | { kind: 'confirmed'; reservation: ConfirmedReservation }
  | { kind: 'invalid_fields'; fields: Record<string, string> }
  | { kind: 'cabin_unavailable' }
  | { kind: 'submission_conflict'; message: string }
  | { kind: 'request_failed' };

const requestFailed: SubmissionOutcome = { kind: 'request_failed' };

export function interpretReservationResponse(status: number, body: unknown): SubmissionOutcome {
  if (status === 200 || status === 201) {
    const stored = reservationResponseSchema.safeParse(body);
    return stored.success
      ? { kind: 'confirmed', reservation: stored.data.reservation }
      : requestFailed;
  }

  const failure = errorResponseSchema.safeParse(body);
  if (!failure.success) {
    return requestFailed;
  }
  const { code, message, fields } = failure.data.error;
  if (status === 400 && code === 'validation_error' && fields !== undefined) {
    return { kind: 'invalid_fields', fields };
  }
  if (status === 409 && code === 'cabin_unavailable') {
    return { kind: 'cabin_unavailable' };
  }
  if (status === 409 && code === 'submission_conflict') {
    return { kind: 'submission_conflict', message };
  }
  return requestFailed;
}
