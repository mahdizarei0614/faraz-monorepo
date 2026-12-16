'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { servicesHref } from '../landing/homepage-navigation';
import type { EnquiryInput, Opportunity } from '@faraz/contracts';
import { sectionScenes } from '../landing/sections';
import { useLocale } from '../i18n/locale-provider';
import { HomepageReturnLink } from '../../components/homepage-return-link';
import {
  SitePage,
  ServiceGrid,
  PathwayGrid,
  ContactPanel,
  ContactIntro,
  ContactEmblemAnchor,
  ConsultationLink,
} from './site-parts';
import { CatalogSearch } from './catalog-search';
import { ServicesPage } from './services-page';
import { ServiceDescription } from './service-grid';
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
  if (catalog === 'about')
    return (
      <SitePage
        title={c.about.title}
        intro={c.about.subtitle}
        scene={sectionScenes.about}
      >
        <div className="reading-copy">
          {c.about.tabs.map((tab, index) => (
            <section key={index} className="glass-panel reading-panel">
              <h2>{tab.title}</h2>
              {tab.paragraphs.filter(Boolean).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </section>
          ))}
          <section className="glass-panel reading-panel">
            <h2>{t('علوم آزمایشگاهی و زیست‌علوم پایه')}</h2>
            <p>{c.about.imageParagraph}</p>
            <ul className="subject-list">
              {c.about.subjects.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </section>
          <ConsultationLink />
        </div>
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
              href={`/services/${s.service}`}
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
          opportunityTitle={opportunity?.title}
          subject={subject}
        />
      </div>
    </SitePage>
  );
}
export function CatalogDetail({
  catalog,
  slug,
}: {
  catalog: string;
  slug: string;
}) {
  const { content: c, t } = useLocale();
  const from = useSearchParams().get('from');
  type DetailItem = {
    slug: string;
    title: string;
    description?: string;
    fullDescription?: string;
    caption?: string;
    contactLabel?: string;
    imageTitle?: string;
    imageDescription?: string;
    tags?: string[];
    imageTags?: string[];
    aliases?: string[];
  };
  const section =
    catalog === 'services' || catalog === 'pathways' || catalog === 'countries'
      ? catalog
      : 'disciplines';
  const item: DetailItem | undefined = c[section].find(
    (entry) => entry.slug === slug,
  );
  if (!item) return null;
  const contextKey =
    catalog === 'services'
      ? 'service'
      : catalog === 'pathways'
        ? 'pathway'
        : catalog === 'countries'
          ? 'country'
          : 'discipline';
  return (
    <SitePage
      title={item.title}
      intro={
        item.description
          ? item.description
          : catalog === 'disciplines'
            ? c.disciplinesIntro
            : c.countriesIntro
      }
      scene={sectionScenes[section]}
    >
      <div className="reading-copy">
        <div className="glass-panel reading-panel">
          {'imageTitle' in item && item.imageTitle !== item.title && (
            <h2>{item.imageTitle}</h2>
          )}
          {item.caption && <p className="service-caption">{item.caption}</p>}
          {item.fullDescription?.trim() && (
            <ServiceDescription text={item.fullDescription} />
          )}
          {'imageDescription' in item && (
            <>
              <p>{item.imageDescription}</p>
              <ul className="tag-list">
                {[...(item.tags ?? []), ...(item.imageTags ?? [])].map(
                  (tag, i) => (
                    <li key={i}>{tag}</li>
                  ),
                )}
              </ul>
            </>
          )}
          {item.aliases && item.aliases.length > 0 && (
            <p>{item.aliases.join(' / ')}</p>
          )}
          {catalog === 'disciplines' && (
            <>
              <p>
                {t(
                  'رشته خود را پیدا کنید و درباره مسیرهای مرتبط با آن بخوانید.',
                )}
              </p>
              <ul className="tag-list" aria-label={t('موضوعات بررسی رشته')}>
                {c.disciplineHeadings.map((heading, i) => (
                  <li key={i}>{heading}</li>
                ))}
              </ul>
            </>
          )}
          {catalog === 'countries' && (
            <p>
              {t(
                'کشور مقصد را انتخاب کنید و مسیرهای تحصیلی و حرفه‌ای آن را بررسی کنید.',
              )}
            </p>
          )}
          {catalog === 'services' ? (
            <Link
              className="pill-button pill-primary"
              href={{ pathname: '/contact', query: { service: slug } }}
            >
              {item.contactLabel?.trim() || t('ارتباط با ما')}
            </Link>
          ) : (
            <ConsultationLink context={{ [contextKey]: slug }}>
              {catalog === 'disciplines'
                ? t('بررسی مسیر من در این رشته')
                : catalog === 'countries'
                  ? t('بررسی مسیر من در این کشور')
                  : c.contact.consultation}
            </ConsultationLink>
          )}
        </div>
        {(catalog === 'countries' || catalog === 'disciplines') && (
          <section>
            <h2>{t('خدمات مرتبط فراز')}</h2>
            <ServiceGrid />
          </section>
        )}
        {catalog === 'countries' && (
          <Link
            className="pill-button pill-secondary"
            href={`/blog/regions/${c.countries.find((s) => s.slug === slug)?.region}`}
          >
            {c.knowledge.action} ↗
          </Link>
        )}
        <div className="page-return-row">
          <HomepageReturnLink />
          <Link
            className="pill-button pill-secondary"
            href={catalog === 'services' ? servicesHref(from) : `/${catalog}`}
          >
            {t('مشاهده همه موارد')}{' '}
            <span className="return-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        </div>
      </div>
    </SitePage>
  );
}
