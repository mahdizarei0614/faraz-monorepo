import 'server-only';
import type { Metadata } from 'next';
import { getOpportunities } from '@faraz/api-client';
import {
  normalizeSearch,
  opportunityIsCurrent,
  opportunityText,
} from '@faraz/contracts';
import { publicBlogApi } from '../blog/blog-api';
import type { Guide, RelatedOpening } from './guide-types';
import { readGuide } from '@faraz/guides';
import { readWebsiteValues } from '../i18n/site-content.server';
export { guideKeys } from '@faraz/guides';

export async function getGuide(key: string) {
  return readGuide(key, await readWebsiteValues());
}

export async function guideMeta(
  key: string,
  locale: 'fa' | 'en',
  title: string,
): Promise<Metadata> {
  const guide = (await getGuide(key))?.[locale];
  return {
    title: guide?.seo || guide?.title || title,
    description: (guide?.description || guide?.lead || guide?.title)?.slice(
      0,
      245,
    ),
    alternates: { canonical: '/' + key },
  };
}
export async function disciplineOpenings(
  guide: Guide,
): Promise<RelatedOpening[]> {
  const rows = await getOpportunities(publicBlogApi()).catch(() => []);
  const term = normalizeSearch(guide.title);
  return rows
    .filter(
      (e) =>
        opportunityIsCurrent(e) &&
        normalizeSearch(e.requirements).includes(term),
    )
    .slice(0, 3)
    .map((e) => ({
      id: e.id,
      title: { fa: e.title, en: opportunityText(e, 'title', 'en') },
      organization: {
        fa: e.organization,
        en: opportunityText(e, 'organization', 'en'),
      },
      type: {
        fa: e.positionType,
        en: opportunityText(e, 'positionType', 'en'),
      },
      deadline: e.deadline,
      country: e.country,
    }));
}
