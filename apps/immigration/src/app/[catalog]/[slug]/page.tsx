import { siteContent as c } from '@faraz/contracts';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogDetail } from '../../../features/site/catalog-content';
import { getRequestLocale } from '../../../features/i18n/request-locale';
import { translate } from '../../../features/i18n/messages';
type Props = { params: Promise<{ catalog: string; slug: string }> };
function lookup(catalog: string, slug: string) {
  if (catalog === 'services') return c.services.find((s) => s.slug === slug);
  if (catalog === 'pathways') return c.pathways.find((s) => s.slug === slug);
  if (catalog === 'countries') return c.countries.find((s) => s.slug === slug);
  if (catalog === 'disciplines')
    return c.disciplines.find((s) => s.slug === slug);
  return undefined;
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { catalog, slug } = await params;
  return {
    title: translate(
      lookup(catalog, slug)?.title ?? 'فراز',
      await getRequestLocale(),
    ),
  };
}
export default async function Page({ params }: Props) {
  const { catalog, slug } = await params;
  if (!lookup(catalog, slug)) notFound();
  return <CatalogDetail catalog={catalog} slug={slug} />;
}
