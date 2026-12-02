import { sql } from 'drizzle-orm';
import {
  check,
  date,
  foreignKey,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const missionsTable = pgTable(
  'missions',
  {
    id: text('id').primaryKey(),
    departsOn: date('departs_on', { mode: 'string' }).notNull(),
    returnsOn: date('returns_on', { mode: 'string' }).notNull(),
  },
  (table) => [
    check('missions_return_after_departure', sql`${table.returnsOn} > ${table.departsOn}`),
  ],
);

export const missionCabinsTable = pgTable(
  'mission_cabins',
  {
    missionId: text('mission_id')
      .notNull()
      .references(() => missionsTable.id),
    cabinId: text('cabin_id').notNull(),
    availableUnits: integer('available_units').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.missionId, table.cabinId] }),
    check('mission_cabins_available_units_not_negative', sql`${table.availableUnits} >= 0`),
  ],
);

export const reservationsTable = pgTable(
  'reservations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    submissionId: uuid('submission_id').notNull().unique(),
    reference: text('reference').notNull().unique(),
    missionId: text('mission_id').notNull(),
    cabinId: text('cabin_id').notNull(),
    guestCount: integer('guest_count').notNull(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone'),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    foreignKey({
      name: 'reservations_mission_cabin_fk',
      columns: [table.missionId, table.cabinId],
      foreignColumns: [missionCabinsTable.missionId, missionCabinsTable.cabinId],
    }),
    check('reservations_guest_count_positive', sql`${table.guestCount} > 0`),
  ],
);
