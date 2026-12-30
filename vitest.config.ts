import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@faraz/api-client': fileURLToPath(
        new URL('./libs/api-client/src/index.ts', import.meta.url),
      ),
      '@faraz/guides': fileURLToPath(
        new URL('./libs/contracts/src/guides.ts', import.meta.url),
      ),
      '@faraz/contracts': fileURLToPath(
        new URL('./libs/contracts/src/index.ts', import.meta.url),
      ),
    },
  },
  test: {
    include: [
      'libs/**/*.test.ts',
      'apps/immigration/src/app/api/**/*.test.ts',
      'apps/immigration/src/features/**/*.test.ts',
    ],
    environment: 'node',
  },
});
