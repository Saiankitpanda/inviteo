import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@inviteo/domain': path.resolve(__dirname, '../../packages/domain/src/index.ts'),
      '@inviteo/i18n': path.resolve(__dirname, '../../packages/i18n/src/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: ['tests/integration/**', 'tests/rules/**', 'tests/e2e/**'],
  },
});
