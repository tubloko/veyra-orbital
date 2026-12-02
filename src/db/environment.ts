import { z } from 'zod';

type DatabaseVariable = 'DATABASE_URL' | 'DATABASE_URL_UNPOOLED';

function readVariable(name: DatabaseVariable): string | undefined {
  const value = process.env[name];
  return value === '' ? undefined : value;
}

function parseDatabaseUrl(name: DatabaseVariable, value: string | undefined): string {
  if (value === undefined) {
    throw new Error(`${name} is not set. Copy .env.example to .env.local and fill it in.`);
  }
  const result = z
    .string()
    .regex(/^postgres(ql)?:\/\//, `${name} must be a postgres:// or postgresql:// URL.`)
    .safeParse(value);
  if (!result.success) {
    throw new Error(result.error.issues.map((issue) => issue.message).join(' '));
  }
  return result.data;
}

export function readDatabaseUrl(): string {
  return parseDatabaseUrl('DATABASE_URL', readVariable('DATABASE_URL'));
}

export function readMigrationDatabaseUrl(): string {
  const unpooledUrl = readVariable('DATABASE_URL_UNPOOLED');
  return unpooledUrl === undefined
    ? readDatabaseUrl()
    : parseDatabaseUrl('DATABASE_URL_UNPOOLED', unpooledUrl);
}
