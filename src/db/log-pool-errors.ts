import type { Pool } from 'pg';
import { logServerError } from '@/logging/log-server-error';

export function logPoolErrors(pool: Pool): void {
  pool.on('error', (error) => logServerError('Idle database connection failed', error));
  // A checked-out client has no pool listener, so its errors would be thrown as uncaught exceptions.
  pool.on('connect', (client) =>
    client.on('error', (error) => logServerError('Database connection failed', error)),
  );
}
