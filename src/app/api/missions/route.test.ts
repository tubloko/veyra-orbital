import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestDatabase } from '@/db/create-test-database';
import { getDatabase } from '@/db/client';
import { seedMissions } from '@/db/seed';
import { GET } from './route';

vi.mock('@/db/client', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/db/client')>();
  return { getDatabase: vi.fn(original.getDatabase) };
});

describe('GET /api/missions', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('answers with the documented error body and no caching when DATABASE_URL is missing', async () => {
    vi.stubEnv('DATABASE_URL', '');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const response = await GET();

    expect(response.status).toBe(500);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({
      error: { code: 'internal_error', message: expect.any(String) },
    });
  });

  it('answers with the missions key and no caching when the query succeeds', async () => {
    const database = await createTestDatabase();
    await seedMissions(database);
    vi.mocked(getDatabase).mockReturnValueOnce(database);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const body = await response.json();
    expect(body.missions).toHaveLength(6);
    expect(body.missions[0]).toEqual({
      id: 'vo-01',
      departsOn: '2031-03-21',
      returnsOn: '2031-03-28',
      cabins: [
        { id: 'solo', availableUnits: 0 },
        { id: 'pair', availableUnits: 1 },
        { id: 'suite', availableUnits: 0 },
      ],
    });
  });
});
