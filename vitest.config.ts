import { defineConfig } from 'vitest/config';

// Kept apart from vite.config.ts so tests do not load the CRXJS plugin.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // Core logic must live in src/core/ to be covered by this gate (NFR-MAINT-2).
      include: ['src/core/**/*.ts'],
      thresholds: { lines: 80, perFile: true },
    },
  },
});
