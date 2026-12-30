import { getOpportunities, getWebsiteValues } from '@faraz/api-client';
import { AdminShell } from '@/components/admin-shell';
import { adminBlogApi } from '@/features/posts/blog-api';
import { readAdminLocale } from '@/features/i18n/admin-locale.server';
import { WebsiteEditor } from './website-editor';
import './content.css';
export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string | string[]; guide?: string }>;
}) {
  const { section, guide } = await searchParams;
  const { t } = await readAdminLocale();
  const api = adminBlogApi();
  const [values, opportunities] = await Promise.all([
    getWebsiteValues(api).catch(() => null),
    getOpportunities(api)
      .then((entries) => entries.slice(0, 3))
      .catch(() => []),
  ]);
  return (
    <AdminShell active="content">
      {values ? (
        <WebsiteEditor
          initial={values}
          initialGuide={guide}
          initialSection={typeof section === 'string' ? section : undefined}
          opportunities={opportunities}
        />
      ) : (
        <>
          <h1>{t('Website content')}</h1>
          <p role="alert">
            {t('Could not load website content. Refresh to retry.')}
          </p>
        </>
      )}
    </AdminShell>
  );
}
