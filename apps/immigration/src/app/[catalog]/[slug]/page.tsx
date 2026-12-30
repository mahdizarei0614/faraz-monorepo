import { notFound } from 'next/navigation';
import { readWebsiteLocale } from '../../../features/i18n/site-content.server';
import { GuidePage } from '../../../features/guides/guide-page';
import {
  getGuide,
  guideMeta,
  disciplineOpenings,
} from '../../../features/guides/guide.server';
import { roadmapSteps } from '../../../features/guides/guide-types';
type Props = { params: Promise<{ catalog: string; slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { catalog, slug } = await params;
  const { locale, content: c } = await readWebsiteLocale();
  const title =
    catalog === 'roadmap'
      ? c.roadmap.spheres[roadmapSteps.findIndex((step) => step === slug)]
          ?.title
      : [...c.countries, ...c.disciplines, ...c.services, ...c.pathways].find(
          (entry) => entry.slug === slug,
        )?.title;
  return guideMeta(catalog + '/' + slug, locale, title ?? c.hero.title);
}
export default async function Page({ params }: Props) {
  const { catalog, slug } = await params;
  const guide = await getGuide(catalog + '/' + slug);
  if (!guide) notFound();
  return (
    <GuidePage
      key={catalog + '/' + slug}
      data={guide}
      base={catalog}
      slug={slug}
      openings={
        catalog === 'disciplines' ? await disciplineOpenings(guide.fa) : []
      }
    />
  );
}
