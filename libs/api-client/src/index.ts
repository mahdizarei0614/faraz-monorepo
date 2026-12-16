import {
  SYSTEM_HEALTH_PATH,
  systemHealthSchema,
  type SystemHealth,
} from '@faraz/contracts';

export class ApiResponseError extends Error {
  constructor(readonly status: number) {
    super(`Faraz API returned HTTP ${status}.`);
    this.name = 'ApiResponseError';
  }
}

export async function getSystemHealth({
  baseUrl,
  signal,
  fetcher = fetch,
}: {
  baseUrl: string;
  signal?: AbortSignal;
  fetcher?: typeof fetch;
}): Promise<SystemHealth> {
  const origin = new URL(baseUrl);
  if (
    !['http:', 'https:'].includes(origin.protocol) ||
    origin.username ||
    origin.password ||
    origin.pathname !== '/' ||
    origin.search ||
    origin.hash
  ) {
    throw new Error('API_BASE_URL must be an HTTP(S) origin.');
  }

  const timeout = AbortSignal.timeout(3000);
  const response = await fetcher(new URL(SYSTEM_HEALTH_PATH, origin), {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });

  if (!response.ok) {
    throw new ApiResponseError(response.status);
  }

  return systemHealthSchema.parse(await response.json());
}

export * from './blog';

export * from './site';

export * from './request-body';
