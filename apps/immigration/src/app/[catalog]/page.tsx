import { siteContent as c, opportunityIsCurrent } from '@faraz/contracts';
import { getOpportunity } from '@faraz/api-client';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogContent } from '../../features/site/catalog-content';
import { publicBlogApi } from '../../features/blog/blog-api';

import { readWebsiteLocale } from '../../features/i18n/site-content.server';
const titles: Record<string, string> = {
  services: 'خدمات',
  pathways: 'مسیرهای تحت پوشش',
  countries: 'کشورهای تحت پوشش',
  disciplines: 'رشته‌های تحت پوشش',
  about: c.about.title,
  contact: c.contact.title,
  consultation: c.contact.consultation,
  roadmap: c.roadmap.title,
};
type Props = {
  params: Promise<{ catalog: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { content, t } = await readWebsiteLocale();
  const key = (await params).catalog;
  const localized: Record<string, string> = {
    services: content.servicesPage.title,
    about: content.about.title,
    contact: content.contact.title,
    roadmap: content.roadmap.title,
    consultation: content.contact.consultation,
  };
  return { title: localized[key] ?? t(titles[key] ?? 'فراز') };
}
export default async function Page({ params, searchParams }: Props) {
  const { catalog } = await params;
  if (!titles[catalog]) notFound();
  const search = await searchParams;
  const query = (name: string) =>
    typeof search[name] === 'string' ? (search[name] as string) : '';
  const context = {
    service: c.services.some((s) => s.slug === query('service'))
      ? query('service')
      : '',
    discipline: c.disciplines.some((s) => s.slug === query('discipline'))
      ? query('discipline')
      : '',
    country: c.countries.some((s) => s.slug === query('country'))
      ? query('country')
      : '',
    pathway: c.pathways.some((s) => s.slug === query('pathway'))
      ? query('pathway')
      : '',
  };
  const opportunity =
    catalog === 'consultation' && query('opportunityId')
      ? await getOpportunity(publicBlogApi(), query('opportunityId')).catch(
          () => null,
        )
      : null;
  return (
    <CatalogContent
      catalog={catalog}
      context={context}
      opportunity={
        opportunity && opportunityIsCurrent(opportunity) ? opportunity : null
      }
      subject={query('subject').slice(0, 200)}
      unavailableOpportunity={
        catalog === 'consultation' &&
        Boolean(query('opportunityId')) &&
        (!opportunity || !opportunityIsCurrent(opportunity))
      }
    />
  );
}
