'use client';
import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLocale } from '../i18n/locale-provider';
import { dateFor, digitsFor } from '../i18n/messages';
import {
  normalizeSearch,
  opportunityIsCurrent,
  opportunityText,
  positionTypes,
  consultationHref,
  type Opportunity,
} from '@faraz/contracts';

function focusAdjacentCard(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (!(event.target instanceof Element)) return;
  const card = event.target.closest('article');
  if (!card) return;
  const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
  const forward = event.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
  const next = forward ? card.nextElementSibling : card.previousElementSibling;
  event.preventDefault();
  next?.querySelector<HTMLAnchorElement>('a')?.focus();
}

function FeaturedActions({ grid }: { grid: RefObject<HTMLDivElement | null> }) {
  const { content: c, locale, t } = useLocale();
  const [edge, setEdge] = useState<'start' | 'end' | 'both' | 'neither'>(
    'both',
  );
  useLayoutEffect(() => {
    const row = grid.current;
    if (!row) return;
    const measure = () => {
      const travel = row.scrollWidth - row.clientWidth;
      const pos = Math.abs(row.scrollLeft);
      setEdge(
        travel <= 1
          ? 'both'
          : pos < 1
            ? 'start'
            : pos >= travel - 1
              ? 'end'
              : 'neither',
      );
    };
    const resize = new ResizeObserver(measure);
    resize.observe(row);
    if (row.firstElementChild) resize.observe(row.firstElementChild);
    row.addEventListener('scroll', measure, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      row.removeEventListener('scroll', measure);
    };
  }, [grid, locale]);

  function move(step: number) {
    const row = grid.current;
    const card = row?.firstElementChild;
    if (!row || !(card instanceof HTMLElement)) return;
    const style = getComputedStyle(row);
    const stride = card.offsetWidth + parseFloat(style.columnGap);
    row.scrollBy({
      left: step * stride * (style.direction === 'rtl' ? -1 : 1),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }

  return (
    <div className="opportunity-actions">
      <Link
        className="pill-button pill-secondary section-more"
        href={c.links.opportunities}
      >
        {c.opportunities.action} ↗
      </Link>
      {edge !== 'both' && (
        <div className="opportunity-pager">
          <button
            type="button"
            className="pill-button pill-secondary"
            disabled={edge === 'start'}
            aria-label={t('فرصت قبلی')}
            onClick={() => move(-1)}
          />
          <button
            type="button"
            className="pill-button pill-secondary"
            disabled={edge === 'end'}
            aria-label={t('فرصت بعدی')}
            onClick={() => move(1)}
          />
        </div>
      )}
    </div>
  );
}

export function OpportunityList({
  entries,
  preview = false,
}: {
  entries: Opportunity[] | null;
  preview?: boolean;
}) {
  const { content: c, locale, t } = useLocale();
  const search = useSearchParams();
  const grid = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState('academic');
  const [country, setCountry] = useState(
    preview ? '' : (search.get('country') ?? ''),
  );
  const [degree, setDegree] = useState(
    preview ? '' : (search.get('degree') ?? ''),
  );
  const [pathway, setPathway] = useState(
    preview ? '' : (search.get('kind') ?? ''),
  );
  const [group, setGroup] = useState('');
  const [limit, setLimit] = useState(12);
  const visible = entries?.filter(
    (e) =>
      opportunityIsCurrent(e) &&
      (preview
        ? e.featured && e.kind === kind
        : (pathway === 'study'
            ? e.kind === 'academic'
            : pathway === 'work'
              ? e.kind === 'work'
              : true) &&
          (!group || group === e.positionType) &&
          (!country || country === e.country) &&
          (!degree ||
            normalizeSearch(
              [e.requirements, e.english.requirements].join(' '),
            ).includes(normalizeSearch(degree)))),
  );
  const cards = preview ? visible : visible?.slice(0, limit);
  return (
    <div className="opportunity-list">
      {preview ? (
        <div
          className="segmented-control"
          role="group"
          aria-label={t('نوع فرصت')}
        >
          {(['academic', 'work'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
            >
              {t(
                value === 'academic' ? 'پوزیشن‌های تحصیلی' : 'پوزیشن‌های کاری',
              )}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div
            className="position-tabs"
            role="group"
            aria-label={t('نوع فرصت')}
          >
            {['', ...positionTypes].map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={!pathway && group === type}
                onClick={() => {
                  setGroup(type);
                  setPathway('');
                  setLimit(12);
                }}
              >
                {t(type || 'همه فرصت‌ها')}
              </button>
            ))}
          </div>
          {(pathway === 'study' || pathway === 'work') && (
            <button
              type="button"
              className="pill-button pill-secondary"
              onClick={() => setPathway('')}
            >
              {t(pathway === 'study' ? 'پوزیشن‌های تحصیلی' : 'پوزیشن‌های کاری')}{' '}
              ×
            </button>
          )}
          <div className="opportunity-filters">
            <label>
              {t('رشته یا پیش‌نیاز مدرکی')}
              <input
                className="search-field"
                type="search"
                value={degree}
                onChange={(e) => {
                  setDegree(e.target.value);
                  setLimit(12);
                }}
                placeholder={t('جست‌وجوی رشته یا مدرک')}
              />
            </label>
            <label>
              {t('کشور')}
              <select
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setLimit(12);
                }}
              >
                <option value="">{t('همه کشورها')}</option>
                {c.countries
                  .filter((item) => item.slug !== 'saudi-arabia')
                  .map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.title}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <p className="position-total" role="status">
            {(visible?.length ?? 0).toLocaleString(locale)} {t('فرصت')}
          </p>
        </>
      )}
      {cards?.length ? (
        <div
          className="opportunity-grid"
          key={kind}
          ref={grid}
          onKeyDown={preview ? focusAdjacentCard : undefined}
        >
          {cards.map((e) => {
            const value = (key: Parameters<typeof opportunityText>[1]) =>
              digitsFor(opportunityText(e, key, locale), locale);
            const unknown = t('اعلام نشده');
            return (
              <article className="opportunity-card glass-panel" key={e.id}>
                <h3 dir="auto">{value('title')}</h3>
                <p dir="auto">{value('organization')}</p>
                {e.demo && (
                  <span className="opportunity-demo">{t('فرصت نمایشی')}</span>
                )}
                <dl>
                  <dt>{t('نوع موقعیت')}</dt>
                  <dd>{value('positionType') || unknown}</dd>
                  <dt>{t('کشور')}</dt>
                  <dd>
                    {c.countries.find((item) => item.slug === e.country)?.title}
                  </dd>
                  <dt>{t('پیش‌نیاز مدرکی')}</dt>
                  <dd dir="auto">{value('requirements') || unknown}</dd>
                  <dt>
                    {t(e.kind === 'academic' ? 'فاند ماهانه' : 'حقوق ماهانه')}
                  </dt>
                  <dd>
                    <bdi>{value('funding') || unknown}</bdi>
                  </dd>
                  <dt>{t('مهلت اقدام')}</dt>
                  <dd>
                    {e.deadline ? (
                      <time dateTime={e.deadline}>
                        {dateFor(e.deadline + 'T12:00:00Z', locale)}
                      </time>
                    ) : (
                      unknown
                    )}
                  </dd>
                </dl>
                <Link
                  prefetch={false}
                  className="card-cta"
                  href={consultationHref({
                    opportunityId: e.id,
                    country: e.country,
                  })}
                >
                  {t('بررسی تخصصی شرایط من')} ↗
                </Link>
              </article>
            );
          })}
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
          {!preview && (group || degree || country || pathway) ? (
            <button
              className="pill-button pill-secondary"
              onClick={() => {
                setGroup('');
                setPathway('');
                setDegree('');
                setCountry('');
              }}
            >
              {t('حذف فیلترها')}
            </button>
          ) : (
            <Link className="pill-button pill-secondary" href="/consultation">
              {c.opportunities.emptyAction}
            </Link>
          )}
        </div>
      )}
      {preview && <FeaturedActions grid={grid} key={'pager-' + kind} />}
      {!preview && visible && visible.length > limit && (
        <button
          type="button"
          className="pill-button pill-secondary position-more"
          onClick={() => setLimit(limit + 12)}
        >
          {t('نمایش بیشتر')}
        </button>
      )}
    </div>
  );
}
