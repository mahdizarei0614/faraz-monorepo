import { z } from 'zod';

export const API_PREFIX = 'api';
export const API_VERSION = '1';
export const SYSTEM_ROUTE = 'system';
export const HEALTH_ROUTE = 'health';
export const SYSTEM_HEALTH_PATH = `/${API_PREFIX}/v${API_VERSION}/${SYSTEM_ROUTE}/${HEALTH_ROUTE}`;

export const systemHealthSchema = z.object({
  status: z.literal('ok'),
  checkedAt: z.iso.datetime(),
});

export type SystemHealth = z.infer<typeof systemHealthSchema>;

export * from './blog';
export * from './catalog';
export * from './site';
export * from './website-copy';
export * from './website-content';
export * from './service-icons';
export * from './guide-types';

export * from './csv';
export * from './knowledge-csv';
export * from './opportunity-csv';
