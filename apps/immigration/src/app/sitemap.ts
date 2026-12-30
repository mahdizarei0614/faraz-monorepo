import type { MetadataRoute } from 'next';
import { getPublishedPosts, getCases } from '@faraz/api-client';
import { siteContent } from '@faraz/contracts';
import { publicBlogApi } from '../features/blog/blog-api';
import { guideKeys } from '../features/guides/guide.server';

export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = new URL(
    process.env.SITE_URL ||
      (process.env.RAILWAY_PUBLIC_DOMAIN
        ? 'https://' + process.env.RAILWAY_PUBLIC_DOMAIN
        : 'http://localhost:3000'),
  ).origin;
  const [posts, cases] = await Promise.all([
    getPublishedPosts(publicBlogApi()),
    getCases(publicBlogApi()),
  ]);
  const pages = new Set([
    '',
    'services',
    'countries',
    'pathways',
    'disciplines',
    'roadmap',
    'blog',
    'opportunities',
    'contact',
    ...guideKeys,
    ...siteContent.regions.map((r) => 'blog/regions/' + r.id),
    ...siteContent.countries
      .filter((c) => c.slug !== 'saudi-arabia')
      .map((c) => 'blog/regions/' + c.region + '/' + c.slug),
  ]);
  return [
    ...Array.from(pages, (path) => ({ url: origin + '/' + path })),
    ...[...posts, ...cases].map((p) => ({
      url: origin + '/blog/' + p.slug,
      lastModified: p.updatedAt,
    })),
  ];
}
