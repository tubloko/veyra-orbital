import { EventEmitter } from 'node:events';
import { inspect } from 'node:util';
import { Pool } from 'pg';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { logPoolErrors } from './log-pool-errors';

describe('logPoolErrors', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs errors of idle connections', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const pool = new Pool();
    logPoolErrors(pool);

    pool.emit('error', new Error('terminating connection'));

    expect(logged.mock.calls[0]?.[0]).toBe('Idle database connection failed');
  });

  it('logs errors of checked-out connections instead of leaving them uncaught', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const pool = new Pool();
    logPoolErrors(pool);
    const client = new EventEmitter();

    pool.emit('connect', client);
    const failure = Object.assign(new Error('Key (email)=(ada@example.com) is quoted'), {
      severity: 'FATAL',
      code: '57P01',
      detail: 'Ada Lovelace',
    });

    expect(() => client.emit('error', failure)).not.toThrow();

    const everythingLogged = inspect(logged.mock.calls, { depth: null });
    expect(logged.mock.calls[0]?.[0]).toBe('Database connection failed');
    expect(everythingLogged).toContain('57P01');
    expect(everythingLogged).not.toMatch(/Ada|ada@example/);
  });
});
