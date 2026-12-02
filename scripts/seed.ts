import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { readDatabaseUrl } from '@/db/environment';
import * as schema from '@/db/schema';
import { seedMissions } from '@/db/seed';

const pool = new Pool({ connectionString: readDatabaseUrl() });

try {
  await seedMissions(drizzle(pool, { schema }));
} finally {
  await pool.end();
}
