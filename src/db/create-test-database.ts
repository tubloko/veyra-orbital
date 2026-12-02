import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from './schema';

export async function createTestDatabase() {
  const database = drizzle(new PGlite(), { schema });
  await migrate(database, { migrationsFolder: './drizzle' });
  return database;
}
