import type { NextConfig } from 'next';
import { resolve } from 'node:path';

const config: NextConfig = {
  poweredByHeader: false,
  output: process.env.FARAZ_STANDALONE === '1' ? 'standalone' : undefined,
  outputFileTracingRoot: resolve(__dirname, '../..'),
  cacheMaxMemorySize: 0,
  experimental: {
    preloadEntriesOnStart: false,
    imgOptConcurrency: 1,
    imgOptMaxInputPixels: 40_000_000,
    // Keep completed renditions in the disk cache and CDN.
    imgOptOperationCache: false,
  },
  images: {
    localPatterns: [
      { pathname: '/images/**', search: '' },
      { pathname: '/blog/media/*', search: '' },
    ],
    maximumResponseBody: 8 * 1024 * 1024,
  },
  async headers() {
    return [
      {
        source: '/:directory(images|fonts)/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, s-maxage=86400' },
        ],
      },
    ];
  },
  turbopack: {
    root: resolve(__dirname, '../..'),
    rules: {
      '*.glsl': { loaders: ['raw-loader'], as: '*.js' },
    },
  },
};

export default config;
