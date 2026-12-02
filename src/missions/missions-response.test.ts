import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMissionsResponse } from './missions-response';

describe('createMissionsResponse', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('answers with the documented error body and hides the original message when the query fails', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await createMissionsResponse(() =>
      Promise.reject(new Error('connect ECONNREFUSED 10.0.0.1:5432 password=hunter2')),
    );

    expect(response.status).toBe(500);
    const body = await response.json();
    expect(body).toEqual({
      error: { code: 'internal_error', message: expect.any(String) },
    });
    expect(JSON.stringify(body)).not.toMatch(/ECONNREFUSED|hunter2|10\.0\.0\.1/);
    expect(logged).toHaveBeenCalled();
  });
});
