'use client';
import { InnerPage } from '../features/terrain/terrain';
import { useLocale } from '../features/i18n/locale-provider';
export default function ErrorPage({ reset }: { reset: () => void }) {
  const { t } = useLocale();
  return (
    <InnerPage id="main-content" className="site-page">
      <header className="page-heading">
        <h1>{t('محتوا در دسترس نیست')}</h1>
        <p>{t('دریافت این صفحه ممکن نشد. دوباره تلاش کنید.')}</p>
      </header>
      <button className="pill-button pill-primary" onClick={reset}>
        {t('تلاش دوباره')}
      </button>
    </InnerPage>
  );
}
