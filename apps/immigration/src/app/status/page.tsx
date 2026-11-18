import { getSystemHealth } from '@faraz/api-client';
import type { Metadata } from 'next';
import { connection } from 'next/server';

export const metadata: Metadata = { title: 'Service status' };

export default async function StatusPage() {
  await connection();
  const health = await getSystemHealth({
    baseUrl: process.env.API_BASE_URL ?? 'http://127.0.0.1:3333',
  }).catch(() => null);

  return (
    <main className="status-page">
      <h1>Service status</h1>
      <p>
        <span className="status-dot" data-online={Boolean(health)} />
        {health ? 'API operational' : 'API unavailable'}
      </p>
      {health && (
        <time dateTime={health.checkedAt}>Checked at {health.checkedAt}</time>
      )}
    </main>
  );
}
