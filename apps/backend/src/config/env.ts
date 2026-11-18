import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { z } from 'zod';

const envSchema = z.object({
  API_HOST: z.string().trim().min(1).default('127.0.0.1'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3333),
  API_DOCS_ENABLED: z.enum(['true', 'false']).optional(),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
});

export function readApiConfig() {
  if (existsSync('.env')) {
    loadEnvFile('.env');
  }

  const env = envSchema.parse(process.env);
  return {
    host: env.API_HOST,
    port: env.API_PORT,
    docsEnabled:
      env.API_DOCS_ENABLED === undefined
        ? env.NODE_ENV !== 'production'
        : env.API_DOCS_ENABLED === 'true',
  };
}
