import { reservationCopy } from '@/config/reservation';
import { guestFieldNames } from './guest-form-schema';
import type { ConfirmedReservation, SubmissionOutcome } from './interpret-reservation-response';

export type SubmissionPhase = 'idle' | 'submitting' | 'failed' | 'received';
type GuestFieldName = (typeof guestFieldNames)[number];

type SubmissionPlan =
  | { kind: 'confirm'; reservation: ConfirmedReservation }
  | { kind: 'return_to_cabin' }
  | {
      kind: 'fix_fields';
      fieldErrors: { name: GuestFieldName; message: string }[];
      generalMessage?: string;
    }
  | { kind: 'retry'; message: string }
  | { kind: 'received'; message: string };

export function chooseSubmissionId(storedId: string | undefined, createId: () => string): string {
  return storedId ?? createId();
}

export function canStartSubmission(phase: SubmissionPhase): boolean {
  return phase === 'idle' || phase === 'failed';
}

function isGuestFieldName(name: string): name is GuestFieldName {
  return guestFieldNames.some((fieldName) => fieldName === name);
}

export function planAfterOutcome(
  outcome: SubmissionOutcome,
  { maximumOccupancy }: { maximumOccupancy: number },
): SubmissionPlan {
  switch (outcome.kind) {
    case 'confirmed':
      return { kind: 'confirm', reservation: outcome.reservation };
    case 'cabin_unavailable':
      return { kind: 'return_to_cabin' };
    case 'invalid_fields': {
      const fieldErrors = Object.entries(outcome.fields).flatMap(([name, message]) =>
        isGuestFieldName(name) && (name !== 'guestCount' || maximumOccupancy > 1)
          ? [{ name, message }]
          : [],
      );
      return fieldErrors.length > 0
        ? { kind: 'fix_fields', fieldErrors }
        : {
            kind: 'fix_fields',
            fieldErrors,
            generalMessage: reservationCopy.detailsNeedAttention,
          };
    }
    case 'submission_conflict':
      return { kind: 'received', message: reservationCopy.submissionReceived };
    case 'request_failed':
      return { kind: 'retry', message: reservationCopy.requestFailed };
  }
}

export function restoreSubmissionState(isReceived: boolean | undefined): {
  phase: SubmissionPhase;
  message?: string;
} {
  return isReceived
    ? { phase: 'received', message: reservationCopy.submissionReceived }
    : { phase: 'idle' };
}
