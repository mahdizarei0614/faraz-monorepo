'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useLocale } from '../i18n/locale-provider';
import { normalizeSearch } from './catalog-search';
import {
  opportunityDeadlineNear,
  opportunityIsCurrent,
  opportunityText,
  sortOpportunities,
  consultationHref,
  type Opportunity,
} from '@faraz/contracts';
export function OpportunityList({
  entries,
  preview = false,
}: {
  entries: Opportunity[] | null;
  preview?: boolean;
}) {
  const { content: c, locale, t } = useLocale();
  const [kind, setKind] = useState<'academic' | 'work'>('academic');
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('');
  const filtered = entries
    ? sortOpportunities(entries.filter((e) => !e.hidden)).filter(
        (e) =>
          e.kind === kind &&
          (preview ||
            ((!country || e.country === country) &&
              normalizeSearch(
                [
                  e.title,
                  e.organization,
                  e.discipline,
                  ...Object.values(e.english),
                ].join(' '),
              ).includes(normalizeSearch(query)))),
      )
    : undefined;
  const visible = preview ? filtered?.slice(0, 3) : filtered;
  return (
    <div className="opportunity-list">
      <div
        className="segmented-control"
        role="group"
        aria-label={t('نوع فرصت')}
      >
        {(
          [
            ['academic', 'پوزیشن‌های تحصیلی'],
            ['work', 'پوزیشن‌های کاری'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={kind === value}
            onClick={() => setKind(value)}
          >
            {t(label)}
          </button>
        ))}
      </div>
      {!preview && (
        <div className="opportunity-filters">
          <label className="search-field">
            <input
              type="search"
              placeholder={t('جست‌وجوی فرصت، مرکز یا رشته')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={t('جست‌وجوی فرصت')}
            />
          </label>
          <label>
            {t('کشور')}
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            >
              <option value="">{t('همه کشورها')}</option>
              {c.countries.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {visible?.length ? (
        <div
          className="opportunity-grid"
          data-tour-scroll={preview || undefined}
        >
          {visible.map((e) => (
            <Link
              className="opportunity-card glass-panel"
              data-active={opportunityIsCurrent(e)}
              key={e.id}
              href={`/opportunities/${e.id}`}
            >
              <div className="opportunity-card-heading">
                <h3>{opportunityText(e, 'title', locale)}</h3>
                <span
                  className="opportunity-status"
                  data-active={opportunityIsCurrent(e)}
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    {opportunityIsCurrent(e) ? (
                      <path
                        d="m3.5 8 3 3 6-6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ) : (
                      <path d="m4.5 4.5 7 7m0-7-7 7" strokeLinecap="round" />
                    )}
                  </svg>
                  {t(opportunityIsCurrent(e) ? 'فعال' : 'غیرفعال')}
                </span>
              </div>
              {e.demo && (
                <span className="opportunity-demo">{t('فرصت نمایشی')}</span>
              )}
              <p>{opportunityText(e, 'organization', locale)}</p>
              <dl>
                <dt>{t('کشور')}</dt>
                <dd>
                  {
                    c.countries.find((country) => country.slug === e.country)
                      ?.title
                  }
                </dd>
                {e.discipline && (
                  <>
                    <dt>{t('حوزه تخصصی')}</dt>
                    <dd>{opportunityText(e, 'discipline', locale)}</dd>
                  </>
                )}
                {e.location && (
                  <>
                    <dt>{t('شهر')}</dt>
                    <dd>{opportunityText(e, 'location', locale)}</dd>
                  </>
                )}
                {e.positionType && (
                  <>
                    <dt>
                      {t(
                        kind === 'academic'
                          ? 'مقطع یا نوع موقعیت'
                          : 'نوع فعالیت',
                      )}
                    </dt>
                    <dd>{opportunityText(e, 'positionType', locale)}</dd>
                  </>
                )}
                {kind === 'academic' && e.funding && (
                  <>
                    <dt>{t('تأمین مالی')}</dt>
                    <dd>{opportunityText(e, 'funding', locale)}</dd>
                  </>
                )}
                {kind === 'work' && e.requirements && (
                  <>
                    <dt>{t('شرایط کلیدی')}</dt>
                    <dd>{opportunityText(e, 'requirements', locale)}</dd>
                  </>
                )}
                {kind === 'work' && e.registration && (
                  <>
                    <dt>{t('معادل‌سازی / ثبت حرفه‌ای')}</dt>
                    <dd>{opportunityText(e, 'registration', locale)}</dd>
                  </>
                )}
                {e.deadline && (
                  <>
                    <dt>{t('مهلت درخواست')}</dt>
                    <dd>
                      {opportunityDeadlineNear(e) && (
                        <span className="opportunity-deadline-hint">
                          {t('مهلت نزدیک است')} ·{' '}
                        </span>
                      )}
                      <time dateTime={e.deadline}>
                        {new Date(e.deadline + 'T12:00:00Z').toLocaleDateString(
                          locale,
                          { timeZone: 'UTC' },
                        )}
                      </time>
                    </dd>
                  </>
                )}
                {e.reviewedAt && (
                  <>
                    <dt>{t('آخرین بررسی توسط فراز')}</dt>
                    <dd>
                      <time dateTime={e.reviewedAt}>
                        {new Date(
                          e.reviewedAt + 'T12:00:00Z',
                        ).toLocaleDateString(locale, { timeZone: 'UTC' })}
                      </time>
                    </dd>
                  </>
                )}
              </dl>
              <span className="card-cta">{t('مشاهده جزئیات')} ↗</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-panel glass-panel">
          <p>
            {entries
              ? c.opportunities.empty
              : t(
                  'دریافت فرصت‌ها موقتاً امکان‌پذیر نیست. لطفاً دوباره تلاش کنید.',
                )}
          </p>
          <Link
            href={consultationHref({ subject: c.opportunities.emptyAction })}
            className="pill-button pill-secondary"
          >
            {c.opportunities.emptyAction}
          </Link>
        </div>
      )}
    </div>
  );
}
