import { describe, expect, it } from 'vitest';
import { interpretReservationResponse } from './interpret-reservation-response';

const reservation = { reference: 'VO-ABC234', missionId: 'vo-02', cabinId: 'pair', guestCount: 2 };

function errorBody(code: string, extra: object = {}) {
  return { error: { code, message: 'A message for the visitor.', ...extra } };
}

describe('interpretReservationResponse', () => {
  it('confirms a stored reservation, new or repeated', () => {
    expect(interpretReservationResponse(201, { reservation })).toEqual({
      kind: 'confirmed',
      reservation,
    });
    expect(interpretReservationResponse(200, { reservation })).toEqual({
      kind: 'confirmed',
      reservation,
    });
  });

  it('maps validation errors to their fields', () => {
    const fields = { email: 'Enter a valid email address.', phone: 'Use 7 to 15 digits.' };
    expect(interpretReservationResponse(400, errorBody('validation_error', { fields }))).toEqual({
      kind: 'invalid_fields',
      fields,
    });
  });

  it('returns the visitor to the cabin step when no unit is left', () => {
    expect(interpretReservationResponse(409, errorBody('cabin_unavailable'))).toEqual({
      kind: 'cabin_unavailable',
    });
  });

  it('recognises a submission conflict', () => {
    expect(interpretReservationResponse(409, errorBody('submission_conflict'))).toEqual({
      kind: 'submission_conflict',
    });
  });

  it('treats server errors as a failed request', () => {
    expect(interpretReservationResponse(500, errorBody('internal_error'))).toEqual({
      kind: 'request_failed',
    });
  });

  it.each([
    ['an unexpected status', 502, { error: 'bad gateway' }],
    ['an invalid request', 400, errorBody('invalid_request')],
    ['an unknown conflict', 409, errorBody('something_new')],
    ['a body that is not JSON', 500, undefined],
    ['a success without a reservation', 201, { reservation: { reference: 7 } }],
    ['validation errors without fields', 400, errorBody('validation_error')],
    ['a 400 with another code', 400, errorBody('cabin_unavailable', { fields: { email: 'x' } })],
    [
      'a 409 with the validation code',
      409,
      errorBody('validation_error', { fields: { email: 'x' } }),
    ],
  ])('treats %s as a failed request', (_description, status, body) => {
    expect(interpretReservationResponse(status, body)).toEqual({ kind: 'request_failed' });
  });
});
