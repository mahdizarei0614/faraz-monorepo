'use client';
import {
  opportunityText,
  opportunityIsCurrent,
  type Opportunity,
} from '@faraz/contracts';
import { sectionScenes } from '../landing/sections';
import { useLocale } from '../i18n/locale-provider';
import { dateFor } from '../i18n/messages';
import { SitePage, ConsultationLink } from './site-parts';
import { OpportunityList } from './opportunities';
export function OpportunitiesContent({
  entries,
}: {
  entries: Opportunity[] | null;
}) {
  const { content: c, t } = useLocale();
  return (
    <SitePage
      title={c.opportunities.title}
      intro={c.opportunities.intro}
      scene={sectionScenes.opportunities}
    >
      <p className="page-intro">
        {t(
          'موقعیت‌های منتخب تحصیل، پژوهش و کار در علوم آزمایشگاهی و زیست‌علوم پایه',
        )}
      </p>
      <OpportunityList entries={entries} />
    </SitePage>
  );
}
export function OpportunityContent({ entry: e }: { entry: Opportunity }) {
  const { content: c, t, locale } = useLocale();
  const text = (field: Parameters<typeof opportunityText>[1]) =>
    t(opportunityText(e, field, locale));
  const current = opportunityIsCurrent(e);
  const fields = [
    ['دانشگاه / مرکز / کارفرما', text('organization')],
    ['کشور', c.countries.find((s) => s.slug === e.country)?.title],
    ['شهر', text('location')],
    [
      'حوزه تخصصی',
      c.disciplines.find(
        (s) =>
          s.slug === text('discipline') || s.title === t(text('discipline')),
      )?.title ?? t(text('discipline')),
    ],
    ['مقطع / نوع فعالیت', text('positionType')],
    ['تأمین مالی', text('funding')],
    ['الزامات', text('requirements')],
    ['ثبت حرفه‌ای / معادل‌سازی', text('registration')],
    ['مهلت درخواست', e.deadline ? dateFor(e.deadline, locale) : ''],
    [
      'آخرین بررسی توسط فراز',
      e.reviewedAt ? dateFor(e.reviewedAt, locale) : '',
    ],
  ];
  return (
    <SitePage
      title={t(text('title'))}
      intro={t(text('organization'))}
      scene={sectionScenes.opportunities}
    >
      <article className="glass-panel reading-panel">
        {e.demo && (
          <p className="opportunity-demo-notice">
            {t('این فرصت نمایشی است و یک فراخوان واقعی نیست.')}
          </p>
        )}
        {!current && (
          <p className="opportunity-closed-notice">
            {t('این فرصت در حال حاضر غیرفعال است و درخواست جدید نمی‌پذیرد.')}
          </p>
        )}
        <p className="multiline">{t(text('description'))}</p>
        <dl className="detail-fields">
          {fields
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label}>
                <dt>{t(label ?? '')}</dt>
                <dd dir="auto">{t(value ?? '')}</dd>
              </div>
            ))}
        </dl>
        <div className="hero-actions">
          {e.officialUrl && (
            <a
              className="pill-button pill-secondary"
              href={e.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('منبع رسمی')} ↗
            </a>
          )}
          <ConsultationLink
            context={
              current
                ? { opportunityId: e.id, country: e.country }
                : { country: e.country }
            }
          >
            {t(current ? 'درخواست بررسی و اقدام' : 'بررسی فرصت‌های مشابه')}
          </ConsultationLink>
        </div>
      </article>
    </SitePage>
  );
}
