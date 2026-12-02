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
