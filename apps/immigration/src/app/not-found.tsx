'use client';
import { InnerPage } from '../features/terrain/terrain';
import Link from 'next/link';
import { useLocale } from '../features/i18n/locale-provider';
export default function NotFound() {
  const { t, locale, content } = useLocale();
  return (
    <InnerPage id="main-content" className="site-page">
      <p className="eyebrow">
        {(404).toLocaleString(locale, { useGrouping: false })}
      </p>
      <header className="page-heading">
        <h1>{t('صفحه پیدا نشد')}</h1>
        <p>
          {t(
            'این صفحه در دسترس نیست. از فهرست بخش‌ها یا صفحه اصلی ادامه دهید.',
          )}
        </p>
      </header>
      <Link href={content.links.home} className="pill-button pill-primary">
        {t('بازگشت به صفحه اصلی')}
      </Link>
    </InnerPage>
  );
}
