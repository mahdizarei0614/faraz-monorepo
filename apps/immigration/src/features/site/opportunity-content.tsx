'use client';
import type { Opportunity } from '@faraz/contracts';
import { sectionScenes } from '../landing/sections';
import { useLocale } from '../i18n/locale-provider';
import { SitePage } from './site-parts';
import { OpportunityList } from './opportunities';
export function OpportunitiesContent({
  entries,
}: {
  entries: Opportunity[] | null;
}) {
  const { content: c } = useLocale();
  return (
    <SitePage
      title={c.opportunities.title}
      intro={
        <strong className="opportunity-intro">{c.opportunities.intro}</strong>
      }
      scene={sectionScenes.opportunities}
    >
      <OpportunityList entries={entries} />
    </SitePage>
  );
}
