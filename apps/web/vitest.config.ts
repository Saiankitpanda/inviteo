import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    // Emulator-backed suites are run via `npm run test:emulator` / `test:rules`.
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/tests/integration.test.ts',
      '**/tests/rules.test.ts',
    ],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
});
