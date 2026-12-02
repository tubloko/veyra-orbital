import { sql } from 'drizzle-orm';
import { inspect } from 'node:util';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getDatabase, type Database } from '@/db/client';
import { createTestDatabase } from '@/db/create-test-database';
import { missionCabinsTable, reservationsTable } from '@/db/schema';
import { seedMissions } from '@/db/seed';
import { POST } from './route';

vi.mock('@/db/client', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/db/client')>();
  return { getDatabase: vi.fn(original.getDatabase) };
});

const guestRequest = {
  submissionId: '3f1c2b0e-8a54-4c5e-9d0a-6b7a1e2f4c11',
  missionId: 'vo-02',
  cabinId: 'pair',
  guestCount: 2,
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '+1 (555) 123-4567',
  notes: 'Window seat please',
};

function post(body: unknown): Promise<Response> {
  return POST(
    new Request('http://localhost/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

describe('POST /api/reservations', () => {
  let database: Database;

  beforeEach(async () => {
    database = await createTestDatabase();
    await seedMissions(database);
    vi.mocked(getDatabase).mockReturnValue(database);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stores a reservation and answers 201 with only the reservation summary', async () => {
    const response = await post(guestRequest);

    expect(response.status).toBe(201);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({
      reservation: {
        reference: expect.stringMatching(/^VO-[A-HJ-NP-Z2-9]{6}$/),
        missionId: 'vo-02',
        cabinId: 'pair',
        guestCount: 2,
      },
    });
    expect(await database.select().from(reservationsTable)).toHaveLength(1);
  });

  it('answers 200 with the same body when the same submission is sent again', async () => {
    const first = await post(guestRequest);
    const second = await post(guestRequest);

    expect(second.status).toBe(200);
    expect(second.headers.get('Cache-Control')).toBe('no-store');
    expect(await second.json()).toEqual(await first.json());
    expect(await database.select().from(reservationsTable)).toHaveLength(1);
  });

  it('answers 409 submission_conflict when the same submission has different details', async () => {
    await post(guestRequest);

    const response = await post({ ...guestRequest, fullName: 'Grace Hopper' });

    expect(response.status).toBe(409);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const body = await response.json();
    expect(body).toEqual({ error: { code: 'submission_conflict', message: expect.any(String) } });
    expect(JSON.stringify(body)).not.toMatch(/Grace|Hopper|Ada|Lovelace/);
  });

  it('answers 409 cabin_unavailable when no unit is left', async () => {
    const soldOutRequest = { ...guestRequest, missionId: 'vo-01' };
    await post(soldOutRequest);

    const response = await post({ ...soldOutRequest, submissionId: crypto.randomUUID() });

    expect(response.status).toBe(409);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({
      error: { code: 'cabin_unavailable', message: expect.any(String) },
    });
    expect(await database.select().from(reservationsTable)).toHaveLength(1);
  });

  it('answers 400 validation_error with the first message per field', async () => {
    const response = await post({ ...guestRequest, email: 'nope', guestCount: 5 });

    expect(response.status).toBe(400);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({
      error: {
        code: 'validation_error',
        message: expect.any(String),
        fields: { email: expect.any(String), guestCount: expect.any(String) },
      },
    });
  });

  it('answers 400 validation_error on missionId for a mission that does not exist', async () => {
    const response = await post({ ...guestRequest, missionId: 'vo-99' });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: {
        code: 'validation_error',
        message: expect.any(String),
        fields: { missionId: expect.any(String) },
      },
    });
    expect(await database.select().from(reservationsTable)).toHaveLength(0);
  });

  it.each([['{"submissionId":'], ['not json'], [''], ['null'], ['[]'], ['"text"']])(
    'answers 400 invalid_request for the body %j',
    async (body) => {
      const response = await post(body);

      expect(response.status).toBe(400);
      expect(response.headers.get('Cache-Control')).toBe('no-store');
      expect(await response.json()).toEqual({
        error: { code: 'invalid_request', message: expect.any(String) },
      });
    },
  );

  it('answers the documented 500 body when the database is unreachable', async () => {
    vi.mocked(getDatabase).mockImplementation(() => {
      throw new Error('connect ECONNREFUSED 10.0.0.1:5432');
    });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const response = await post(guestRequest);

    expect(response.status).toBe(500);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const body = await response.json();
    expect(body).toEqual({ error: { code: 'internal_error', message: expect.any(String) } });
    expect(JSON.stringify(body)).not.toMatch(/ECONNREFUSED|10\.0\.0\.1/);
  });

  it('keeps guest details out of the response and the log when the database fails during the insert', async () => {
    await database.execute(
      sql`alter table ${reservationsTable} add constraint reject_everyone check (full_name = '')`,
    );
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const response = await post(guestRequest);

    expect(response.status).toBe(500);
    const everythingSent = await response.text();
    const everythingLogged = inspect(logged.mock.calls, { depth: null, maxStringLength: null });
    const guestDetails = /Ada|Lovelace|ada@example|555|123-4567|Window seat/;
    expect(everythingSent).not.toMatch(guestDetails);
    expect(everythingLogged).not.toMatch(guestDetails);
    expect(everythingLogged).toContain('23514');
    expect(everythingLogged).toContain('reject_everyone');
    expect(everythingLogged).toContain('insert into "reservations"');
    expect(await database.select().from(reservationsTable)).toHaveLength(0);
  });

  it('leaves availability untouched when the database fails after the insert', async () => {
    await database.execute(
      sql`alter table ${missionCabinsTable} add constraint reject_taking check (available_units >= 5) not valid`,
    );
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const response = await post(guestRequest);

    expect(response.status).toBe(500);
    expect(await database.select().from(reservationsTable)).toHaveLength(0);
  });
});
