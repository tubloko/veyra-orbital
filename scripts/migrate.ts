import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import { readMigrationDatabaseUrl } from '@/db/environment';

const pool = new Pool({ connectionString: readMigrationDatabaseUrl() });

try {
  await migrate(drizzle(pool), { migrationsFolder: './drizzle' });
} finally {
  await pool.end();
}
