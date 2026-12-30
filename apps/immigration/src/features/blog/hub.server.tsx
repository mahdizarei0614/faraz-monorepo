import { getKnowledgeFeed } from '@faraz/api-client';
import { siteContent } from '@faraz/contracts';
import { notFound } from 'next/navigation';
import { readWebsiteLocale } from '../i18n/site-content.server';
import { publicBlogApi } from './blog-api';
import { KnowledgeContent } from './knowledge-content';

type Props = {
  params: Promise<{ region?: string; country?: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
async function resolveHub({ params, searchParams }: Props) {
  const { region = '', country = '' } = await params;
  if (region && !siteContent.regions.some((r) => r.id === region)) notFound();
  if (
    country &&
    (!siteContent.countries.some(
      (c) => c.slug === country && c.region === region,
    ) ||
      country === 'saudi-arabia')
  )
    notFound();
  const search = await searchParams;
  const get = (name: string, n: number) =>
    typeof search[name] === 'string' ? search[name].slice(0, n) : '';
  const page = Math.min(10000, Math.max(1, parseInt(get('page', 6), 10) || 1));
  return { region, country, q: get('q', 120), topic: get('topic', 100), page };
}
export async function hubMetadata(props: Props) {
  const { region, country, topic, q, page } = await resolveHub(props);
  const { locale, content: c, t } = await readWebsiteLocale();
  const place =
    c.countries.find((x) => x.slug === country)?.title ??
    c.regions.find((x) => x.id === region)?.title ??
    '';
  return {
    title: (locale === 'fa' ? [t('بانک دانش'), place] : [place, t('بانک دانش')])
      .filter(Boolean)
      .join(' '),
    description: t('اخبار، تحلیل‌ها و اطلاعات تخصصی'),
    alternates: {
      canonical: region
        ? '/blog/regions/' + region + (country ? '/' + country : '')
        : '/blog',
    },
    robots: q || topic || page > 1 ? { index: false, follow: true } : undefined,
  };
}
export async function Hub(props: Props) {
  const query = await resolveHub(props);
  const load = (locale: 'fa' | 'en') =>
    getKnowledgeFeed(publicBlogApi(), { ...query, locale }).catch(() => null);
  const [fa, en] = await Promise.all([load('fa'), load('en')]);
  return <KnowledgeContent query={query} feeds={{ fa, en }} />;
}
