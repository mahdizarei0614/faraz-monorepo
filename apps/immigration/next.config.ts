import type { NextConfig } from 'next';
import { resolve } from 'node:path';

const config: NextConfig = {
  poweredByHeader: false,
  output: process.env.FARAZ_STANDALONE === '1' ? 'standalone' : undefined,
  outputFileTracingRoot: resolve(__dirname, '../..'),
  turbopack: {
    root: resolve(__dirname, '../..'),
    rules: {
      '*.glsl': { loaders: ['raw-loader'], as: '*.js' },
    },
  },
};

export default config;
