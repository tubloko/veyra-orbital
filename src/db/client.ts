import { attachDatabasePool } from '@vercel/functions';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { Pool } from 'pg';
import { readDatabaseUrl } from './environment';
import { logPoolErrors } from './log-pool-errors';
import * as schema from './schema';

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

const connectionTimeoutMilliseconds = 5000;
const queryTimeoutMilliseconds = 10_000;

let database: Database | undefined;

export function getDatabase(): Database {
  if (!database) {
    const pool = new Pool({
      connectionString: readDatabaseUrl(),
      connectionTimeoutMillis: connectionTimeoutMilliseconds,
      query_timeout: queryTimeoutMilliseconds,
    });
    logPoolErrors(pool);
    attachDatabasePool(pool);
    database = drizzle(pool, { schema });
  }
  return database;
}
