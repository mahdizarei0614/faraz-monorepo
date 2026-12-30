'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  homepageServiceHref,
  servicesHref,
} from '../landing/homepage-navigation';
import { serviceIcons } from '@faraz/contracts';
import { useEffect } from 'react';
import { digitsFor } from '../i18n/messages';
import { useLocale } from '../i18n/locale-provider';
import './service-grid.css';

function ServiceIcon({ icon }: { icon: string }) {
  return (
    <svg
      className="service-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={serviceIcons[icon]?.path} />
    </svg>
  );
}

export function ServiceGrid({ catalog = false }: { catalog?: boolean }) {
  const { content, locale } = useLocale();
  const { services, servicesPage } = content;
  const from = useSearchParams().get('from');
  const router = useRouter();

  useEffect(() => {
    if (!catalog) return;
    // Preserve bookmarked /services#slug links without adding a history entry.
    function openLegacyService() {
      const slug = location.hash.slice(1);
      if (services.some((item) => item.slug === slug))
        router.replace(servicesHref(from, slug));
    }
    openLegacyService();
    window.addEventListener('hashchange', openLegacyService);
    return () => window.removeEventListener('hashchange', openLegacyService);
  }, [catalog, services, from, router]);

  const tiles = (items: typeof services) => (
    <div className="service-grid" data-tour-scroll={!catalog || undefined}>
      {items.map((item) => (
        <Link
          className="service-tile glass-panel"
          key={item.slug}
          data-service={item.slug}
          prefetch={catalog ? null : false}
          href={
            catalog
              ? servicesHref(from, item.slug)
              : homepageServiceHref(item.slug)
          }
        >
          <ServiceIcon icon={item.icon} />
          <span className="service-tile-title">
            {digitsFor(item.title, locale)}
          </span>
          {!catalog && (
            <span className="service-open-arrow" aria-hidden="true" />
          )}
          <span className="service-summary">
            {digitsFor(item.description, locale)}
          </span>
          {catalog && (
            <span className="service-tile-action">
              {digitsFor(servicesPage.cardAction, locale)}
              <span className="service-open-arrow" aria-hidden="true" />
            </span>
          )}
        </Link>
      ))}
    </div>
  );

  if (!catalog) return tiles(services);
  const groups = [
    { title: servicesPage.title, items: services.slice(0, 3) },
    { title: servicesPage.preparationTitle, items: services.slice(3, 7) },
    { title: servicesPage.portugalTitle, items: services.slice(7) },
  ];
  return (
    <div className="service-catalog-groups">
      {groups.map(({ title, items }, index) => (
        <section className="service-catalog-group" key={index}>
          <h2>{digitsFor(title, locale)}</h2>
          {tiles(items)}
        </section>
      ))}
    </div>
  );
}
