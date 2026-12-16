import type { NextConfig } from 'next';
import { resolve } from 'node:path';

const config: NextConfig = {
  poweredByHeader: false,
  output: process.env.FARAZ_STANDALONE === '1' ? 'standalone' : undefined,
  outputFileTracingRoot: resolve(__dirname, '../..'),
  cacheMaxMemorySize: 0,
  experimental: { preloadEntriesOnStart: false },
  turbopack: { root: resolve(__dirname, '../..') },
};

export default config;
