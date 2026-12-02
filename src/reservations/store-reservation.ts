import { and, eq, gt, sql } from 'drizzle-orm';
import { TransactionRollbackError } from 'drizzle-orm/errors';
import type { Database } from '@/db/client';
import { missionCabinsTable, missionsTable, reservationsTable } from '@/db/schema';
import { createReference } from './create-reference';
import type { ReservationDetails } from './reservation-schema';

export type StoredReservation = {
  reference: string;
  missionId: string;
  cabinId: string;
  guestCount: number;
};

export type StoreReservationResult =
  | { status: 'stored' | 'repeated'; reservation: StoredReservation }
  | { status: 'unknown_mission' | 'cabin_unavailable' | 'submission_conflict' };

type StoredRow = typeof reservationsTable.$inferSelect;

function hasSameDetails(row: StoredRow, details: ReservationDetails): boolean {
  return (
    row.missionId === details.missionId &&
    row.cabinId === details.cabinId &&
    row.guestCount === details.guestCount &&
    row.fullName === details.fullName &&
    row.email === details.email &&
    row.phone === (details.phone ?? null) &&
    row.notes === (details.notes ?? null)
  );
}

function toStoredReservation(row: StoredRow): StoredReservation {
  return {
    reference: row.reference,
    missionId: row.missionId,
    cabinId: row.cabinId,
    guestCount: row.guestCount,
  };
}

export async function storeReservation(
  database: Database,
  details: ReservationDetails,
): Promise<StoreReservationResult> {
  try {
    return await database.transaction(async (transaction) => {
      await transaction.execute(sql`set local lock_timeout = '5s'`);
      // The client query timeout cannot stop a stuck transaction: its rollback would time out too and
      // the connection would return to the pool with the insert still open.
      await transaction.execute(sql`set local transaction_timeout = '8s'`);

      const [mission] = await transaction
        .select({ cabinId: missionCabinsTable.cabinId })
        .from(missionsTable)
        .leftJoin(
          missionCabinsTable,
          and(
            eq(missionCabinsTable.missionId, missionsTable.id),
            eq(missionCabinsTable.cabinId, details.cabinId),
          ),
        )
        .where(eq(missionsTable.id, details.missionId));
      if (!mission) {
        return { status: 'unknown_mission' };
      }
      if (mission.cabinId === null) {
        return { status: 'cabin_unavailable' };
      }

      const [inserted] = await transaction
        .insert(reservationsTable)
        .values({ ...details, reference: createReference() })
        .onConflictDoNothing({ target: reservationsTable.submissionId })
        .returning();
      if (!inserted) {
        const [existing] = await transaction
          .select()
          .from(reservationsTable)
          .where(eq(reservationsTable.submissionId, details.submissionId));
        if (!existing) {
          throw new Error('A conflicting reservation disappeared before it could be read.');
        }
        return hasSameDetails(existing, details)
          ? { status: 'repeated', reservation: toStoredReservation(existing) }
          : { status: 'submission_conflict' };
      }

      const takenUnits = await transaction
        .update(missionCabinsTable)
        .set({ availableUnits: sql`${missionCabinsTable.availableUnits} - 1` })
        .where(
          and(
            eq(missionCabinsTable.missionId, details.missionId),
            eq(missionCabinsTable.cabinId, details.cabinId),
            gt(missionCabinsTable.availableUnits, 0),
          ),
        )
        .returning({ missionId: missionCabinsTable.missionId });
      if (takenUnits.length === 0) {
        transaction.rollback();
      }

      return { status: 'stored', reservation: toStoredReservation(inserted) };
    });
  } catch (error) {
    if (error instanceof TransactionRollbackError) {
      return { status: 'cabin_unavailable' };
    }
    throw error;
  }
}
