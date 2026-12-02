import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // Each PGlite database takes about two seconds to start, and several times that under CPU load.
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
