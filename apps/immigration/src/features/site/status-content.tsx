'use client';
import { InnerPage } from '../terrain/terrain';
import type { SystemHealth } from '@faraz/contracts';
import { useLocale } from '../i18n/locale-provider';
export function StatusContent({ health }: { health: SystemHealth | null }) {
  const { locale, t } = useLocale();
  return (
    <InnerPage id="main-content" className="status-page" tabIndex={-1}>
      <h1>{t('وضعیت سرویس')}</h1>
      <p>
        <span className="status-dot" data-online={Boolean(health)} />
        {t(health ? 'سرویس در دسترس است' : 'سرویس در دسترس نیست')}
      </p>
      {health && (
        <time dateTime={health.checkedAt}>
          {t('آخرین بررسی')}:{' '}
          {new Intl.DateTimeFormat(locale, {
            dateStyle: 'medium',
            timeStyle: 'short',
          }).format(new Date(health.checkedAt))}
        </time>
      )}
    </InnerPage>
  );
}
