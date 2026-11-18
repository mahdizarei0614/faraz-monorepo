import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@faraz/contracts': fileURLToPath(
        new URL('./libs/contracts/src/index.ts', import.meta.url),
      ),
    },
  },
  test: {
    include: ['libs/**/*.test.ts'],
    environment: 'node',
  },
});
