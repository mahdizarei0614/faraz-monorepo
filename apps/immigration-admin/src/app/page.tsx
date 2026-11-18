import { getSystemHealth } from '@faraz/api-client';
import { API_VERSION, SYSTEM_HEALTH_PATH } from '@faraz/contracts';
import { Activity, LayoutGrid, Mountain } from 'lucide-react';
import Link from 'next/link';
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
    <div className="min-h-dvh md:grid md:grid-cols-[234px_1fr]">
      <aside className="flex flex-wrap items-center justify-between gap-5 border-b border-[#284436] bg-[#14291f] p-5 text-white md:block md:border-r md:border-b-0 md:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-[#b8ebcb] text-[#14291f]">
            <Mountain size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">
              Faraz Immigration
            </p>
            <p className="mt-1 text-xs text-[#bfcec4]">Admin</p>
          </div>
        </div>
        <nav className="md:mt-10" aria-label="Administration">
          <Link
            href="/"
            aria-current="page"
            className="flex items-center gap-3 rounded-md bg-white/10 px-3 py-2.5 text-sm font-medium"
          >
            <LayoutGrid size={16} aria-hidden="true" />
            Overview
          </Link>
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-10 md:py-14">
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
      </main>
    </div>
  );
}
