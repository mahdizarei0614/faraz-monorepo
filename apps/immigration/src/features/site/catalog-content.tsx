'use client';
import Link from 'next/link';
import type { EnquiryInput, Opportunity } from '@faraz/contracts';
import { sectionScenes } from '../landing/sections';
import { useLocale } from '../i18n/locale-provider';
import {
  SitePage,
  PathwayGrid,
  ContactPanel,
  ContactIntro,
  ContactEmblemAnchor,
  ConsultationLink,
} from './site-parts';
import { CatalogSearch } from './catalog-search';
import { roadmapSteps } from '../guides/guide-types';
import { ServicesPage } from './services-page';
import { ContactForm } from '../landing/contact-form';
type Context = Partial<
  Pick<
    EnquiryInput,
    'service' | 'discipline' | 'country' | 'pathway' | 'opportunityId'
  >
>;
export function CatalogContent({
  catalog,
  context = {},
  opportunity = null,
  subject = '',
  unavailableOpportunity = false,
}: {
  catalog: string;
  context?: Context;
  opportunity?: Opportunity | null;
  subject?: string;
  unavailableOpportunity?: boolean;
}) {
  const { content: c, t, locale } = useLocale();
  const titles: Record<string, string> = {
    services: t('خدمات'),
    pathways: t('مسیرهای تحت پوشش'),
    countries: t('کشورهای تحت پوشش'),
    disciplines: t('رشته‌های تحت پوشش'),
    about: c.about.title,
    contact: c.contact.title,
    consultation: c.contact.consultation,
    roadmap: c.roadmap.title,
  };
  if (catalog === 'services') return <ServicesPage />;
  if (catalog === 'pathways')
    return (
      <SitePage
        title={titles[catalog] ?? c.hero.title}
        scene={sectionScenes.pathways}
      >
        <PathwayGrid />
      </SitePage>
    );
  if (catalog === 'countries' || catalog === 'disciplines')
    return (
      <SitePage
        title={titles[catalog] ?? c.hero.title}
        intro={catalog === 'countries' ? c.countriesIntro : c.disciplinesIntro}
        scene={sectionScenes[catalog]}
      >
        <CatalogSearch
          items={catalog === 'countries' ? c.countries : c.disciplines}
          base={catalog}
          label={catalog === 'countries' ? c.countrySearch : c.disciplineSearch}
        />
      </SitePage>
    );
  if (catalog === 'contact')
    return (
      <SitePage
        title={c.contact.title}
        showEyebrow={false}
        headingArt={<ContactEmblemAnchor />}
        intro={<ContactIntro />}
        scene={sectionScenes.contact}
      >
        <ContactPanel serviceSlug={context.service} />
      </SitePage>
    );
  if (catalog === 'roadmap')
    return (
      <SitePage
        title={c.roadmap.title}
        intro={c.roadmap.imageIntro}
        scene={sectionScenes.faq}
      >
        <p className="page-intro">{c.roadmap.intro}</p>
        <div className="roadmap-grid">
          {c.roadmap.spheres.map((s, i) => (
            <Link
              href={'/roadmap/' + roadmapSteps[i]}
              className="glass-panel reading-panel"
              key={s.service}
            >
              <span className="eyebrow">{(i + 1).toLocaleString(locale)}</span>
              <h2>{s.title}</h2>
              <p>{s.description}</p>
              <span className="card-cta">{t('مشاهده جزئیات')} ↗</span>
            </Link>
          ))}
        </div>
        <ConsultationLink>{c.hero.primary}</ConsultationLink>
      </SitePage>
    );
  return (
    <SitePage
      title={c.contact.consultation}
      intro={c.hero.primary}
      scene={sectionScenes.services}
    >
      {unavailableOpportunity && (
        <p role="status">
          {t(
            'فرصت انتخاب‌شده در دسترس نیست. می‌توانید درخواست بررسی مسیر دیگری را ثبت کنید.',
          )}
        </p>
      )}
      <div className="glass-panel consultation-panel">
        <ContactForm
          consultation
          context={{ ...context, opportunityId: opportunity?.id ?? '' }}
          opportunityTitle={
            locale === 'en'
              ? opportunity?.english.title || opportunity?.title
              : opportunity?.title
          }
          subject={subject}
        />
      </div>
    </SitePage>
  );
}
