import { describe, expect, it } from 'vitest';
import { reservationCopy } from '@/config/reservation';
import {
  canStartSubmission,
  chooseSubmissionId,
  planAfterOutcome,
  restoreSubmissionState,
  type SubmissionPhase,
} from './submission-plan';

const reservation = {
  reference: 'VO-ABC234',
  missionId: 'vo-02',
  cabinId: 'pair',
  guestCount: 2,
} as const;

describe('chooseSubmissionId', () => {
  it('reuses the stored id, so a retry after a refresh is the same attempt', () => {
    expect(chooseSubmissionId('stored-id', () => 'new-id')).toBe('stored-id');
  });

  it('creates an id only for the first submission of an attempt', () => {
    expect(chooseSubmissionId(undefined, () => 'new-id')).toBe('new-id');
  });
});

describe('canStartSubmission', () => {
  it.each<[SubmissionPhase, boolean]>([
    ['idle', true],
    ['failed', true],
    ['submitting', false],
    ['received', false],
  ])('in the %s phase: %s', (phase, expected) => {
    expect(canStartSubmission(phase)).toBe(expected);
  });
});

describe('planAfterOutcome', () => {
  const options = { maximumOccupancy: 2 };

  it('confirms a stored reservation', () => {
    expect(planAfterOutcome({ kind: 'confirmed', reservation }, options)).toEqual({
      kind: 'confirm',
      reservation,
    });
  });

  it('returns to the cabin step when no unit is left', () => {
    expect(planAfterOutcome({ kind: 'cabin_unavailable' }, options)).toEqual({
      kind: 'return_to_cabin',
    });
  });

  it('shows each message on its field', () => {
    const plan = planAfterOutcome(
      {
        kind: 'invalid_fields',
        fields: { phone: 'Use 7 to 15 digits.', email: 'Enter a valid email address.' },
      },
      options,
    );
    expect(plan).toEqual({
      kind: 'fix_fields',
      fieldErrors: [
        { name: 'phone', message: 'Use 7 to 15 digits.' },
        { name: 'email', message: 'Enter a valid email address.' },
      ],
    });
  });

  it('falls back to one message when no error belongs to a visible field', () => {
    expect(
      planAfterOutcome(
        { kind: 'invalid_fields', fields: { missionId: 'This mission does not exist.' } },
        options,
      ),
    ).toEqual({
      kind: 'fix_fields',
      fieldErrors: [],
      generalMessage: reservationCopy.detailsNeedAttention,
    });
    expect(
      planAfterOutcome(
        { kind: 'invalid_fields', fields: { guestCount: 'No.' } },
        { maximumOccupancy: 1 },
      ),
    ).toEqual({
      kind: 'fix_fields',
      fieldErrors: [],
      generalMessage: reservationCopy.detailsNeedAttention,
    });
  });

  it('keeps a conflicting attempt as received, with our own message and no way to resubmit', () => {
    const plan = planAfterOutcome({ kind: 'submission_conflict' }, options);
    expect(plan).toEqual({ kind: 'received', message: reservationCopy.submissionReceived });
    expect(canStartSubmission('received')).toBe(false);
  });

  it('lets the visitor try the same attempt again after a failed request', () => {
    expect(planAfterOutcome({ kind: 'request_failed' }, options)).toEqual({
      kind: 'retry',
      message: reservationCopy.requestFailed,
    });
  });
});

describe('restoreSubmissionState', () => {
  it('shows the received message again, with no way to submit, after a refresh', () => {
    const restored = restoreSubmissionState(true);
    expect(restored).toEqual({ phase: 'received', message: reservationCopy.submissionReceived });
    expect(canStartSubmission(restored.phase)).toBe(false);
  });

  it('starts idle when no conflict was recorded', () => {
    expect(restoreSubmissionState(undefined)).toEqual({ phase: 'idle' });
  });
});
