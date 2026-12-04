import { siteContent as c } from '@faraz/contracts';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogDetail } from '../../../features/site/catalog-content';

import { readWebsiteLocale } from '../../../features/i18n/site-content.server';
type Props = { params: Promise<{ catalog: string; slug: string }> };
function lookup(
  catalog: string,
  slug: string,
  items: Record<
    'services' | 'countries' | 'disciplines' | 'pathways',
    readonly { slug: string; title: string }[]
  > = c,
) {
  if (catalog === 'services')
    return items.services.find((s) => s.slug === slug);
  if (catalog === 'pathways')
    return items.pathways.find((s) => s.slug === slug);
  if (catalog === 'countries')
    return items.countries.find((s) => s.slug === slug);
  if (catalog === 'disciplines')
    return items.disciplines.find((s) => s.slug === slug);
  return undefined;
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { catalog, slug } = await params;
  const { content, t } = await readWebsiteLocale();
  return { title: lookup(catalog, slug, content)?.title ?? t('فراز') };
}
export default async function Page({ params }: Props) {
  const { catalog, slug } = await params;
  if (!lookup(catalog, slug)) notFound();
  return <CatalogDetail catalog={catalog} slug={slug} />;
}
