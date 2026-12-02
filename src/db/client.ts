import { drizzle } from 'drizzle-orm/node-postgres';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { Pool } from 'pg';
import { readDatabaseUrl } from './environment';
import * as schema from './schema';

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

let database: Database | undefined;

export function getDatabase(): Database {
  database ??= drizzle(new Pool({ connectionString: readDatabaseUrl() }), { schema });
  return database;
}
