import { sql } from 'drizzle-orm';
import { check, date, integer, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';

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
