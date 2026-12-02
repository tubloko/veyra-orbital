import { z } from 'zod';

const missingMessage = (name: string) =>
  `${name} is not set. Copy .env.example to .env.local and fill it in.`;

const requiredUrl = (name: string) =>
  z.string({ error: missingMessage(name) }).min(1, missingMessage(name));

const runtimeSchema = z.object({ DATABASE_URL: requiredUrl('DATABASE_URL') });

const migrationSchema = z.union([
  z.object({ DATABASE_URL_UNPOOLED: requiredUrl('DATABASE_URL_UNPOOLED') }),
  z.object({ DATABASE_URL: requiredUrl('DATABASE_URL') }),
]);

export function readDatabaseUrl(source: NodeJS.ProcessEnv = process.env): string {
  const result = runtimeSchema.safeParse(source);
  if (!result.success) {
    throw new Error(missingMessage('DATABASE_URL'));
  }
  return result.data.DATABASE_URL;
}

export function readMigrationDatabaseUrl(source: NodeJS.ProcessEnv = process.env): string {
  const result = migrationSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`${missingMessage('DATABASE_URL_UNPOOLED')} DATABASE_URL works as a fallback.`);
  }
  return 'DATABASE_URL_UNPOOLED' in result.data
    ? result.data.DATABASE_URL_UNPOOLED
    : result.data.DATABASE_URL;
}
