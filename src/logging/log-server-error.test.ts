import { DrizzleQueryError } from 'drizzle-orm/errors';
import { inspect } from 'node:util';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { logServerError } from './log-server-error';

describe('logServerError', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs name, message, code, stack and cause but never the attached client', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const cause = Object.assign(new Error('socket closed'), { code: 'ECONNRESET' });
    const error = Object.assign(new Error('terminating connection', { cause }), {
      code: '57P01',
      client: { password: 'secret-client' },
    });

    logServerError('Idle database connection failed', error);

    const [context, description] = logged.mock.calls[0] ?? [];
    expect(context).toBe('Idle database connection failed');
    expect(description).toMatchObject({
      name: 'Error',
      message: 'terminating connection',
      code: '57P01',
      stack: expect.stringContaining('terminating connection'),
      cause: { message: 'socket closed', code: 'ECONNRESET' },
    });
    expect(JSON.stringify(description)).not.toContain('secret-client');
  });
});

describe('logServerError with database errors', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function createQuotingDatabaseFailure() {
    const databaseError = Object.assign(
      new Error('new row for relation "reservations" violates check constraint "ada@example.com"'),
      {
        severity: 'ERROR',
        code: '23514',
        detail: 'Failing row contains (Ada Lovelace, ada@example.com, +1 555 123 4567).',
        where: 'COPY reservations, line 1: "Ada Lovelace"',
        hint: 'Check Ada Lovelace',
        table: 'reservations',
        column: 'guest_count',
        constraint: 'reservations_guest_count_positive',
        params: ['Ada Lovelace'],
      },
    );
    return new DrizzleQueryError(
      'insert into "reservations" ("full_name", "email") values ($1, $2)',
      ['Ada Lovelace', 'ada@example.com'],
      databaseError,
    );
  }

  it('keeps what identifies the failure and nothing a guest typed', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    logServerError('Failed to store reservation', createQuotingDatabaseFailure());

    const [, description] = logged.mock.calls[0] ?? [];
    expect(description).toMatchObject({
      name: 'Error',
      query: 'insert into "reservations" ("full_name", "email") values ($1, $2)',
      stack: expect.stringContaining('createQuotingDatabaseFailure'),
      cause: {
        code: '23514',
        severity: 'ERROR',
        table: 'reservations',
        column: 'guest_count',
        constraint: 'reservations_guest_count_positive',
      },
    });
    const everythingLogged = inspect(logged.mock.calls, { depth: null, maxStringLength: null });
    expect(everythingLogged).not.toMatch(/Ada|ada@example|555 123|Failing row|violates/);
  });

  it('recognises a database error that is not wrapped by Drizzle', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const bare = Object.assign(new Error('invalid input syntax for type uuid: "Ada Lovelace"'), {
      severity: 'ERROR',
      code: '22P02',
    });

    logServerError('Failed to store reservation', bare);

    const everythingLogged = inspect(logged.mock.calls, { depth: null, maxStringLength: null });
    expect(everythingLogged).toContain('22P02');
    expect(everythingLogged).not.toContain('Ada Lovelace');
  });

  it('does not log thrown values that are not errors', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    logServerError('Failed to store reservation', 'Ada Lovelace ada@example.com');

    expect(inspect(logged.mock.calls)).not.toContain('Ada Lovelace');
  });
});
