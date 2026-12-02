import { and, eq, sql } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Database } from '@/db/client';
import { createTestDatabase } from '@/db/create-test-database';
import { missionCabinsTable, reservationsTable } from '@/db/schema';
import { seedMissions } from '@/db/seed';
import type { ReservationDetails } from './reservation-schema';
import { storeReservation } from './store-reservation';

const referencePattern = /^VO-[A-HJ-NP-Z2-9]{6}$/;

function createDetails(overrides: Partial<ReservationDetails> = {}): ReservationDetails {
  return {
    submissionId: crypto.randomUUID(),
    missionId: 'vo-02',
    cabinId: 'pair',
    guestCount: 2,
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: undefined,
    notes: undefined,
    ...overrides,
  };
}

async function readAvailableUnits(database: Database, missionId: string, cabinId: string) {
  const [row] = await database
    .select({ availableUnits: missionCabinsTable.availableUnits })
    .from(missionCabinsTable)
    .where(
      and(eq(missionCabinsTable.missionId, missionId), eq(missionCabinsTable.cabinId, cabinId)),
    );
  return row?.availableUnits;
}

describe('storeReservation', () => {
  let database: Database;

  beforeEach(async () => {
    database = await createTestDatabase();
    await seedMissions(database);
  });

  it('stores the reservation and takes exactly one unit', async () => {
    const details = createDetails({
      missionId: 'vo-04',
      cabinId: 'solo',
      guestCount: 1,
      phone: '+1 555 123 4567',
      notes: 'Window seat',
    });

    const result = await storeReservation(database, details);

    expect(result).toEqual({
      status: 'stored',
      reservation: {
        reference: expect.stringMatching(referencePattern),
        missionId: 'vo-04',
        cabinId: 'solo',
        guestCount: 1,
      },
    });
    expect(await readAvailableUnits(database, 'vo-04', 'solo')).toBe(1);
    expect(await readAvailableUnits(database, 'vo-04', 'pair')).toBe(1);
    const rows = await database.select().from(reservationsTable);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      submissionId: details.submissionId,
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      phone: '+1 555 123 4567',
      notes: 'Window seat',
    });
  });

  it('stores absent optional fields as null', async () => {
    await storeReservation(database, createDetails());

    const [row] = await database.select().from(reservationsTable);
    expect(row).toMatchObject({ phone: null, notes: null });
  });

  it('gives the last unit to one request and stores nothing for the rejected one', async () => {
    const first = await storeReservation(database, createDetails({ missionId: 'vo-01' }));
    const second = await storeReservation(database, createDetails({ missionId: 'vo-01' }));

    expect(first.status).toBe('stored');
    expect(second).toEqual({ status: 'cabin_unavailable' });
    expect(await readAvailableUnits(database, 'vo-01', 'pair')).toBe(0);
    expect(await database.select().from(reservationsTable)).toHaveLength(1);
  });

  it('rejects a cabin that is sold out from the start without storing anything', async () => {
    const result = await storeReservation(
      database,
      createDetails({ missionId: 'vo-01', cabinId: 'solo', guestCount: 1 }),
    );

    expect(result).toEqual({ status: 'cabin_unavailable' });
    expect(await database.select().from(reservationsTable)).toHaveLength(0);
  });

  it('returns the same reservation and takes no second unit when a submission is repeated', async () => {
    const details = createDetails({ missionId: 'vo-04', cabinId: 'solo', guestCount: 1 });

    const first = await storeReservation(database, details);
    const second = await storeReservation(database, { ...details });

    expect(first.status).toBe('stored');
    expect(second.status).toBe('repeated');
    expect(second).toMatchObject({
      reservation: first.status === 'stored' ? first.reservation : undefined,
    });
    expect(await readAvailableUnits(database, 'vo-04', 'solo')).toBe(1);
    expect(await database.select().from(reservationsTable)).toHaveLength(1);
  });

  it('returns a repeated submission even after the last unit was taken by it', async () => {
    const details = createDetails({ missionId: 'vo-01' });

    await storeReservation(database, details);
    const repeated = await storeReservation(database, details);

    expect(repeated.status).toBe('repeated');
    expect(await readAvailableUnits(database, 'vo-01', 'pair')).toBe(0);
  });

  it.each([
    ['mission', { missionId: 'vo-03' }],
    ['cabin', { cabinId: 'suite' as const }],
    ['guest count', { guestCount: 1 }],
    ['name', { fullName: 'Grace Hopper' }],
    ['email', { email: 'grace@example.com' }],
    ['phone', { phone: '+1 555 123 4567' }],
    ['notes', { notes: 'Quiet please' }],
  ])(
    'reports a conflict and changes nothing when a repeated submission has a different %s',
    async (_field, change) => {
      const details = createDetails();
      await storeReservation(database, details);
      const unitsBefore = await readAvailableUnits(database, 'vo-02', 'pair');

      const result = await storeReservation(database, { ...details, ...change });

      expect(result).toEqual({ status: 'submission_conflict' });
      expect(await readAvailableUnits(database, 'vo-02', 'pair')).toBe(unitsBefore);
      const rows = await database.select().from(reservationsTable);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ fullName: 'Ada Lovelace', email: 'ada@example.com' });
    },
  );

  it('reports an unknown mission without storing anything', async () => {
    const result = await storeReservation(database, createDetails({ missionId: 'vo-99' }));

    expect(result).toEqual({ status: 'unknown_mission' });
    expect(await database.select().from(reservationsTable)).toHaveLength(0);
  });

  it('gives every reservation its own reference', async () => {
    await storeReservation(database, createDetails());
    await storeReservation(database, createDetails({ missionId: 'vo-05' }));

    const references = (await database.select().from(reservationsTable)).map(
      (row) => row.reference,
    );
    expect(new Set(references).size).toBe(2);
  });

  it('rejects a guest count of zero in the database itself', async () => {
    await expect(
      database.insert(reservationsTable).values({
        submissionId: crypto.randomUUID(),
        reference: 'VO-AAAAAA',
        missionId: 'vo-02',
        cabinId: 'pair',
        guestCount: 0,
        fullName: 'Ada Lovelace',
        email: 'ada@example.com',
      }),
    ).rejects.toThrow();
  });
  it('limits lock waiting and total transaction time while storing', async () => {
    await database.execute(
      sql`create table observed_limits (lock_timeout text, transaction_timeout text)`,
    );
    await database.execute(sql`
      create function observe_limits() returns trigger language plpgsql as $$
      begin
        insert into observed_limits
        values (current_setting('lock_timeout'), current_setting('transaction_timeout'));
        return new;
      end $$`);
    await database.execute(
      sql`create trigger observe_limits before insert on reservations for each row execute function observe_limits()`,
    );

    await storeReservation(database, createDetails());

    const observed = await database.execute(sql`select * from observed_limits`);
    expect(observed).toMatchObject({ rows: [{ lock_timeout: '5s', transaction_timeout: '8s' }] });
  });

  it('reports a cabin without a row for the mission as unavailable and stores nothing', async () => {
    await database
      .delete(missionCabinsTable)
      .where(
        and(eq(missionCabinsTable.missionId, 'vo-02'), eq(missionCabinsTable.cabinId, 'pair')),
      );

    const result = await storeReservation(database, createDetails());

    expect(result).toEqual({ status: 'cabin_unavailable' });
    expect(await database.select().from(reservationsTable)).toHaveLength(0);
  });
});
