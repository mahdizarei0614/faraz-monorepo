'use client';
import { useLocale } from '../i18n/locale-provider';
import Link from 'next/link';
import { ContentCarousel } from '../blog/blog-carousel';
import '../blog/blog.css';
export function RegionCards() {
  const { content: c, locale, t } = useLocale();
  return (
    <ContentCarousel
      label={t('کشورگردی')}
      cards={c.regions.map((region, i) => (
        <article key={region.id} className="blog-card region-card">
          <Link
            href={`/blog/regions/${region.id}`}
            draggable={false}
            prefetch={false}
          >
            <div
              className="region-art"
              data-region={region.id}
              aria-hidden="true"
            >
              <span className="region-orbit" />
              <span className="region-number">
                {(i + 1).toLocaleString(locale, { minimumIntegerDigits: 2 })}
              </span>
            </div>
            <div className="blog-card-copy">
              <h3>{region.title}</h3>
              <p>
                {region.count.toLocaleString(locale)}{' '}
                {locale === 'fa' ? 'کشور' : 'countries'}
              </p>
              <span className="card-cta">
                {c.knowledge.action} <span aria-hidden="true">↗</span>
              </span>
            </div>
          </Link>
        </article>
      ))}
    />
  );
}
