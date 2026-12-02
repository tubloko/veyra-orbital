import { describe, expect, it } from 'vitest';
import { parseReservationRequest, type ReservationRequestInput } from './reservation-schema';

const validRequest: ReservationRequestInput = {
  submissionId: '3f1c2b0e-8a54-4c5e-9d0a-6b7a1e2f4c11',
  missionId: 'vo-02',
  cabinId: 'pair',
  guestCount: 2,
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
};

function fieldsFor(overrides: Record<string, unknown>): Record<string, string> {
  const result = parseReservationRequest({ ...validRequest, ...overrides });
  return result.success ? {} : result.fields;
}

describe('parseReservationRequest', () => {
  it('accepts a request without optional fields and trims text', () => {
    const result = parseReservationRequest({
      ...validRequest,
      fullName: '  Ada Lovelace  ',
      email: ' ada@example.com ',
    });

    expect(result).toEqual({
      success: true,
      details: {
        ...validRequest,
        fullName: 'Ada Lovelace',
        email: 'ada@example.com',
        phone: undefined,
        notes: undefined,
      },
    });
  });

  it('treats empty optional fields as absent', () => {
    const result = parseReservationRequest({ ...validRequest, phone: '  ', notes: '' });

    expect(result).toMatchObject({
      success: true,
      details: { phone: undefined, notes: undefined },
    });
  });

  it('reports every broken field with its first message', () => {
    const result = parseReservationRequest({ submissionId: 'nope', email: 'nope' });

    expect(result.success).toBe(false);
    expect(Object.keys(result.success ? {} : result.fields).sort()).toEqual([
      'cabinId',
      'email',
      'fullName',
      'guestCount',
      'missionId',
      'submissionId',
    ]);
  });

  it('requires a submission id that is a UUID', () => {
    expect(fieldsFor({ submissionId: '12345' })).toHaveProperty('submissionId');
    expect(fieldsFor({ submissionId: undefined })).toHaveProperty('submissionId');
  });

  it('requires a mission id', () => {
    expect(fieldsFor({ missionId: '' })).toHaveProperty('missionId');
    expect(fieldsFor({ missionId: undefined })).toHaveProperty('missionId');
  });

  it('accepts only configured cabins', () => {
    expect(fieldsFor({ cabinId: 'penthouse' })).toHaveProperty('cabinId');
  });

  it('checks occupancy against the chosen cabin', () => {
    expect(fieldsFor({ cabinId: 'solo', guestCount: 1 })).toEqual({});
    expect(fieldsFor({ cabinId: 'solo', guestCount: 2 })).toHaveProperty('guestCount');
    expect(fieldsFor({ cabinId: 'pair', guestCount: 2 })).toEqual({});
    expect(fieldsFor({ cabinId: 'pair', guestCount: 3 })).toHaveProperty('guestCount');
    expect(fieldsFor({ cabinId: 'suite', guestCount: 2 })).toEqual({});
    expect(fieldsFor({ cabinId: 'suite', guestCount: 3 })).toHaveProperty('guestCount');
  });

  it('accepts only whole guest counts of at least one', () => {
    expect(fieldsFor({ guestCount: 0 })).toHaveProperty('guestCount');
    expect(fieldsFor({ guestCount: -1 })).toHaveProperty('guestCount');
    expect(fieldsFor({ guestCount: 1.5 })).toHaveProperty('guestCount');
    expect(fieldsFor({ guestCount: '2' })).toHaveProperty('guestCount');
    expect(fieldsFor({ guestCount: undefined })).toHaveProperty('guestCount');
  });

  it('still reports occupancy when another field is broken', () => {
    expect(fieldsFor({ cabinId: 'solo', guestCount: 2, email: 'nope' })).toHaveProperty(
      'guestCount',
    );
  });

  it('limits the full name to 2 to 100 characters after trimming, in any script', () => {
    expect(fieldsFor({ fullName: ' A ' })).toHaveProperty('fullName');
    expect(fieldsFor({ fullName: '李雷' })).toEqual({});
    expect(fieldsFor({ fullName: 'a'.repeat(100) })).toEqual({});
    expect(fieldsFor({ fullName: `  ${'a'.repeat(100)}  ` })).toEqual({});
    expect(fieldsFor({ fullName: 'a'.repeat(101) })).toHaveProperty('fullName');
    expect(fieldsFor({ fullName: '𠮷'.repeat(100) })).toEqual({});
    expect(fieldsFor({ fullName: '𠮷'.repeat(101) })).toHaveProperty('fullName');
  });

  it('requires a valid email of at most 254 characters', () => {
    expect(fieldsFor({ email: 'not-an-email' })).toHaveProperty('email');
    expect(fieldsFor({ email: '' })).toHaveProperty('email');
    const local = 'a'.repeat(64);
    const longestDomain = `${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(57)}.com`;
    expect(`${local}@${longestDomain}`).toHaveLength(254);
    expect(fieldsFor({ email: `${local}@${longestDomain}` })).toEqual({});
    expect(fieldsFor({ email: `${local}@${longestDomain}d` })).toHaveProperty('email');
  });

  it('accepts phone numbers with 7 to 15 digits and the allowed punctuation only', () => {
    expect(fieldsFor({ phone: '+1 (555) 123-4567' })).toEqual({});
    expect(fieldsFor({ phone: '1234567' })).toEqual({});
    expect(fieldsFor({ phone: '123456' })).toHaveProperty('phone');
    expect(fieldsFor({ phone: '+123456789012345' })).toEqual({});
    expect(fieldsFor({ phone: '+1234567890123456' })).toHaveProperty('phone');
    expect(fieldsFor({ phone: '555-123-456x' })).toHaveProperty('phone');
    expect(fieldsFor({ phone: '555+1234567' })).toHaveProperty('phone');
  });

  it('limits notes to 500 characters after trimming', () => {
    expect(fieldsFor({ notes: 'n'.repeat(500) })).toEqual({});
    expect(fieldsFor({ notes: ` ${'n'.repeat(500)} ` })).toEqual({});
    expect(fieldsFor({ notes: 'n'.repeat(501) })).toHaveProperty('notes');
  });

  it('rejects anything that is not an object', () => {
    expect(parseReservationRequest(null).success).toBe(false);
    expect(parseReservationRequest([validRequest]).success).toBe(false);
    expect(parseReservationRequest('text').success).toBe(false);
  });
  it('rejects NUL characters and malformed text in free text fields', () => {
    for (const field of ['fullName', 'notes', 'missionId']) {
      expect(fieldsFor({ [field]: 'Ada\0Lovelace' })).toHaveProperty(field);
      expect(fieldsFor({ [field]: 'Ada\uD800Lovelace' })).toHaveProperty(field);
    }
    expect(fieldsFor({ fullName: 'Ada 😀 Lovelace' })).toEqual({});
  });

  it('treats null optional fields as absent', () => {
    const result = parseReservationRequest({ ...validRequest, phone: null, notes: null });

    expect(result).toMatchObject({
      success: true,
      details: { phone: undefined, notes: undefined },
    });
  });

  it('allows only the literal space and one leading plus in a phone number', () => {
    expect(fieldsFor({ phone: '555\n123\n4567' })).toHaveProperty('phone');
    expect(fieldsFor({ phone: '555\t123\t4567' })).toHaveProperty('phone');
    expect(fieldsFor({ phone: '555\u00A0123\u00A04567' })).toHaveProperty('phone');
    expect(fieldsFor({ phone: '++15551234567' })).toHaveProperty('phone');
    expect(fieldsFor({ phone: '+1 555 123 4567' })).toEqual({});
  });
});
