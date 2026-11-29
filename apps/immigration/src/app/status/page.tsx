import { getSystemHealth } from '@faraz/api-client';
import { connection } from 'next/server';
import { StatusContent } from '../../features/site/status-content';
export default async function Page() {
  await connection();
  const health = await getSystemHealth({
    baseUrl: process.env.API_BASE_URL ?? 'http://127.0.0.1:3333',
  }).catch(() => null);
  return <StatusContent health={health} />;
}
