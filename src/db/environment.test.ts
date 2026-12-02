import { afterEach, describe, expect, it, vi } from 'vitest';
import { readDatabaseUrl, readMigrationDatabaseUrl } from './environment';

describe('database environment', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('names the missing variable', () => {
    vi.stubEnv('DATABASE_URL', '');

    expect(() => readDatabaseUrl()).toThrow(/DATABASE_URL is not set/);
  });

  it('accepts postgres and postgresql URLs', () => {
    vi.stubEnv('DATABASE_URL', 'postgresql://user:pass@host/db');
    expect(readDatabaseUrl()).toBe('postgresql://user:pass@host/db');
    vi.stubEnv('DATABASE_URL', 'postgres://user:pass@host/db');
    expect(readDatabaseUrl()).toBe('postgres://user:pass@host/db');
  });

  it('rejects other values, naming the variable and never the value', () => {
    vi.stubEnv('DATABASE_URL', 'mysql://user:hunter2@host/db');

    expect(() => readDatabaseUrl()).toThrow(/DATABASE_URL must be a postgres/);
    expect(() => readDatabaseUrl()).not.toThrow(/hunter2/);
  });

  it('prefers the unpooled URL for migrations and falls back to the pooled one', () => {
    vi.stubEnv('DATABASE_URL', 'postgres://pooled/db');
    vi.stubEnv('DATABASE_URL_UNPOOLED', 'postgres://direct/db');
    expect(readMigrationDatabaseUrl()).toBe('postgres://direct/db');

    vi.stubEnv('DATABASE_URL_UNPOOLED', '');
    expect(readMigrationDatabaseUrl()).toBe('postgres://pooled/db');
  });
});
