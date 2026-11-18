import { expect, it, vi } from 'vitest';
import { ApiResponseError, getSystemHealth } from './index';

const baseUrl = 'http://127.0.0.1:3333';
const health = { status: 'ok', checkedAt: '2026-11-18T00:00:00.000Z' };

it('requests and validates the versioned health response', async () => {
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValue(Response.json(health));
  await expect(getSystemHealth({ baseUrl, fetcher })).resolves.toEqual(health);
  expect(fetcher).toHaveBeenCalledWith(
    new URL('/api/v1/system/health', baseUrl),
    expect.objectContaining({ cache: 'no-store' }),
  );
});

it('rejects failed or invalid API responses', async () => {
  const failed = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(null, { status: 503 }));
  const invalid = vi
    .fn<typeof fetch>()
    .mockResolvedValue(Response.json({ status: 'ok' }));
  await expect(
    getSystemHealth({ baseUrl, fetcher: failed }),
  ).rejects.toBeInstanceOf(ApiResponseError);
  await expect(
    getSystemHealth({ baseUrl, fetcher: invalid }),
  ).rejects.toThrow();
});
