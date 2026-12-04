import {
  readAdminLocale,
  adminWebsiteValues,
} from '@/features/i18n/admin-locale.server';
import { getEnquiries } from '@faraz/api-client';
import { websiteContent } from '@faraz/contracts';
import { connection } from 'next/server';
import { AdminShell } from '@/components/admin-shell';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { adminBlogApi } from '@/features/posts/blog-api';
export async function generateMetadata() {
  const { t } = await readAdminLocale();
  return { title: t('Enquiries') };
}
export default async function Page() {
  const { t, locale } = await readAdminLocale();
  await connection();
  const content = websiteContent(locale, await adminWebsiteValues());
  const entries = await getEnquiries(adminBlogApi()).catch(() => null);
  return (
    <AdminShell active="enquiries">
      <header className="mb-7">
        <h1 className="text-4xl font-semibold"> {t('Enquiries')} </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t(
            'Contact messages and consultation requests saved by the website.',
          )}
        </p>
      </header>
      <div className="grid gap-5">
        {entries?.length ? (
          entries.map((entry) => (
            <Card key={entry.id} className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 dir="auto" className="text-xl font-semibold">
                  {entry.subject}
                </h2>
                <Badge>
                  {entry.kind === 'consultation'
                    ? t('Consultation')
                    : t('Contact')}
                </Badge>
              </div>
              <p dir="auto" className="text-sm">
                {entry.name} · <bdi>{entry.phone}</bdi>
                {entry.email && (
                  <>
                    {' '}
                    · <bdi>{entry.email}</bdi>
                  </>
                )}
              </p>
              <p
                className="whitespace-pre-wrap text-sm leading-loose"
                dir="auto"
              >
                {entry.message}
              </p>
              <dl className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                {(
                  [
                    [
                      t('Service'),
                      content.services.find((s) => s.slug === entry.service)
                        ?.title,
                    ],
                    [
                      t('Discipline'),
                      content.disciplines.find(
                        (s) => s.slug === entry.discipline,
                      )?.title,
                    ],
                    [
                      t('Country'),
                      content.countries.find((s) => s.slug === entry.country)
                        ?.title,
                    ],
                    [
                      t('Pathway'),
                      content.pathways.find((s) => s.slug === entry.pathway)
                        ?.title,
                    ],
                    [t('Opportunity'), entry.opportunityTitle],
                  ] as const
                )
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label}>
                      <dt>{t(label)}</dt>
                      <dd className="mt-1" dir="auto">
                        {value}
                      </dd>
                    </div>
                  ))}
              </dl>
              <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                <time dateTime={entry.createdAt}>
                  {new Date(entry.createdAt).toLocaleString(locale, {
                    timeZone: 'UTC',
                  })}{' '}
                  {t('UTC')}{' '}
                </time>
                <span>
                  {' '}
                  {t('Reference:')} {entry.id}
                </span>
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-8 text-sm text-muted-foreground">
            {entries
              ? t('No enquiries yet. New website requests appear here.')
              : t('Could not load enquiries. Refresh to retry.')}
          </Card>
        )}
      </div>
    </AdminShell>
  );
}
