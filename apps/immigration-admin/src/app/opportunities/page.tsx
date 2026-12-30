import { readAdminLocale } from '@/features/i18n/admin-locale.server';
import { getOpportunities } from '@faraz/api-client';
import Link from 'next/link';
import { connection } from 'next/server';
import { CsvUpload } from '@/components/csv-upload';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { adminBlogApi } from '@/features/posts/blog-api';
import { OpportunityManager } from '@/features/opportunities/opportunity-manager';
export async function generateMetadata() {
  const { t } = await readAdminLocale();
  return { title: t('Opportunities') };
}
export default async function Page() {
  const { t } = await readAdminLocale();
  await connection();
  const entries = await getOpportunities(adminBlogApi(), true).catch(
    () => null,
  );
  return (
    <>
      <header className="opportunities-heading">
        <div>
          <p className="opportunities-eyebrow"> {t('CONTENT MANAGEMENT')} </p>
          <h1> {t('Opportunities')} </h1>
          <p>
            {t(
              'Manage academic and work listings, from first draft to applications closed.',
            )}
          </p>
        </div>
        <Button asChild>
          <Link href="/opportunities/new">
            <Plus size={17} aria-hidden="true" /> {t('New opportunity')}{' '}
          </Link>
        </Button>
      </header>
      <CsvUpload mode="opportunities" />
      <OpportunityManager entries={entries} />
    </>
  );
}
