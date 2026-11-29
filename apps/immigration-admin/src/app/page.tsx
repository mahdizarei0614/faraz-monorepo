import { getSystemHealth } from '@faraz/api-client';
import { API_VERSION, SYSTEM_HEALTH_PATH } from '@faraz/contracts';
import { Activity } from 'lucide-react';
import { AdminShell } from '@/components/admin-shell';
import { connection } from 'next/server';
import { RefreshButton } from '@/components/refresh-button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default async function Dashboard() {
  await connection();
  const health = await getSystemHealth({
    baseUrl: process.env.API_BASE_URL ?? 'http://127.0.0.1:3333',
  }).catch(() => null);

  return (
    <AdminShell active="overview">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Backend status and API details.
          </p>
        </div>
        <RefreshButton />
      </div>
      <Card aria-live="polite">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-md bg-secondary text-primary">
                <Activity size={18} aria-hidden="true" />
              </span>
              <div>
                <CardTitle>Backend</CardTitle>
                <CardDescription className="mt-1">Faraz API</CardDescription>
              </div>
            </div>
            <Badge
              className={
                health
                  ? 'bg-[#def0e3] text-[#195235]'
                  : 'bg-[#f8e3df] text-[#8b302a]'
              }
            >
              {health ? 'Operational' : 'Unavailable'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-5 border-t pt-5 text-sm sm:grid-cols-[1.2fr_0.6fr_1.2fr]">
            <div>
              <dt className="text-muted-foreground">Health endpoint</dt>
              <dd className="mt-1 font-mono text-xs">{SYSTEM_HEALTH_PATH}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">API version</dt>
              <dd className="mt-1">v{API_VERSION}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Last successful check</dt>
              <dd className="mt-1">
                {health ? (
                  <time dateTime={health.checkedAt}>{health.checkedAt}</time>
                ) : (
                  'Unavailable'
                )}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </AdminShell>
  );
}
