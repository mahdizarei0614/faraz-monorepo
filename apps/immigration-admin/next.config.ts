import type { NextConfig } from 'next';
import { resolve } from 'node:path';

const config: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    // Docker copies the static guides into the admin image at build time.
    return process.env.NODE_ENV === 'development'
      ? [
          {
            source: '/guides/:path*',
            destination: 'http://127.0.0.1:3000/guides/:path*',
          },
        ]
      : [];
  },
  output: process.env.FARAZ_STANDALONE === '1' ? 'standalone' : undefined,
  outputFileTracingRoot: resolve(__dirname, '../..'),
  cacheMaxMemorySize: 0,
  experimental: { preloadEntriesOnStart: false },
  turbopack: { root: resolve(__dirname, '../..') },
};

export default config;
