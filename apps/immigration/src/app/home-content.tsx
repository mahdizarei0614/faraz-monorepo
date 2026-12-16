'use client';
import type { ReactNode } from 'react';
import { sections, type SectionId } from '../features/landing/sections';
import type { Opportunity } from '@faraz/contracts';
import { useLocale } from '../features/i18n/locale-provider';
import { SiteImage } from '../features/images/site-image';
import Link from 'next/link';
import { FaqSpheres } from '../features/landing/faq-spheres';
import { StoryPicker } from '../features/landing/story-picker';
import { LandingTour } from '../features/landing/landing-tour';
import { CatalogSearch } from '../features/site/catalog-search';
import {
  ServiceGrid,
  PathwayGrid,
  ContactPanel,
  ContactIntro,
  ContactEmblemAnchor,
  ConsultationLink,
} from '../features/site/site-parts';
import { RegionCards } from '../features/site/knowledge';
import { OpportunityList } from '../features/site/opportunities';
import '../features/site/site.css';

export function HomeContent({
  opportunities,
}: {
  opportunities: Opportunity[] | null;
}) {
  const { content: c, locale, t } = useLocale();
  const chapters = {
    overview: {
      className: 'hero',
      content: (
        <div className="hero-copy">
          <h1 id="overview-heading" lang={locale}>
            {c.hero.title}
          </h1>
          <p className="formatted-copy">{c.hero.description}</p>
          <div className="hero-actions">
            <ConsultationLink>{c.hero.primary}</ConsultationLink>
            <Link className="pill-button pill-secondary" href={c.links.roadmap}>
              {c.hero.secondary}
            </Link>
          </div>
        </div>
      ),
    },
    services: {
      className: 'landing-section services-section',
      content: (
        <>
          <div className="section-heading">
            <p className="eyebrow">{t('تخصص، در هر قدم')}</p>
            <h2 id="services-heading">{t('خدمات')}</h2>
            <p>{c.servicesIntro}</p>
          </div>
          <ServiceGrid />
        </>
      ),
    },
    disciplines: {
      className: 'landing-section catalog-section',
      content: (
        <>
          <div className="section-heading">
            <h2 id="disciplines-heading">{t('رشته‌های تحت پوشش')}</h2>
            <p>{c.disciplinesIntro}</p>
          </div>
          <CatalogSearch
            items={c.disciplines}
            preview={c.disciplines.slice(0, 24).map((item) => item.slug)}
            base="disciplines"
            label={c.disciplineSearch}
          />
          <Link
            href={c.links.disciplines}
            className="pill-button pill-secondary section-more"
          >
            {t('مشاهده همه رشته‌ها')} <span aria-hidden="true">↗</span>
          </Link>
        </>
      ),
    },
    countries: {
      className: 'landing-section catalog-section',
      content: (
        <>
          <div className="section-heading">
            <h2 id="countries-heading">{t('کشورهای تحت پوشش')}</h2>
            <p>{c.countriesIntro}</p>
          </div>
          <CatalogSearch
            items={c.countries}
            preview={c.countries.slice(0, 24).map((item) => item.slug)}
            base="countries"
            label={c.countrySearch}
          />
          <Link
            href={c.links.countries}
            className="pill-button pill-secondary section-more"
          >
            {t('مشاهده همه کشورها')} <span aria-hidden="true">↗</span>
          </Link>
        </>
      ),
    },
    pathways: {
      className: 'landing-section pathways-section',
      content: (
        <>
          <div className="section-heading">
            <h2 id="pathways-heading">{t('مسیرهای تحت پوشش')}</h2>
          </div>
          <div className="pathway-scene" data-webgl-anchor aria-hidden="true" />
          <PathwayGrid preview />
        </>
      ),
    },
    faq: {
      className: 'landing-section faq-section',
      content: (
        <>
          <div className="section-heading">
            <h2 id="faq-heading">{c.roadmap.title}</h2>
            <p>{c.roadmap.intro}</p>
          </div>
          <FaqSpheres />
        </>
      ),
    },
    opportunities: {
      className: 'landing-section opportunities-section',
      content: (
        <>
          <div className="section-heading">
            <h2 id="opportunities-heading">{c.opportunities.title}</h2>
            <p className="formatted-copy">{c.opportunities.intro}</p>
          </div>
          <div
            className="opportunity-scene"
            data-webgl-anchor
            aria-hidden="true"
          />
          <OpportunityList entries={opportunities} preview />
          <Link
            className="pill-button pill-secondary section-more"
            href={c.links.opportunities}
          >
            {c.opportunities.action} ↗
          </Link>
        </>
      ),
    },
    blog: {
      className: 'landing-section blog-section',
      content: (
        <>
          <div className="section-heading">
            <h2 id="blog-heading">{c.knowledge.title}</h2>
            <p>{c.knowledge.intro}</p>
          </div>
          <RegionCards />
          <Link
            className="pill-button pill-secondary blog-more"
            href={c.links.blog}
          >
            {t('مشاهده بیشتر')} ↗
          </Link>
        </>
      ),
    },
    about: {
      className: 'landing-section stories-section',
      content: (
        <>
          <div className="section-heading">
            <h2 id="about-heading">{c.about.title}</h2>
            <p>{c.about.subtitle}</p>
          </div>
          <div className="story-card">
            <div className="story-photo">
              <SiteImage
                src={c.images.journey}
                alt={c.about.journeyAlt}
                fill
                sizes="(max-width: 720px) 90vw, (max-width: 1344px) 54vw, 720px"
              />
            </div>
            <StoryPicker />
          </div>
        </>
      ),
    },
    contact: {
      className: 'landing-section contact-section',
      content: (
        <>
          <header className="section-heading contact-heading">
            <ContactEmblemAnchor />
            <h2 id="contact-heading">{c.contact.title}</h2>
            <ContactIntro />
          </header>
          <ContactPanel preview />
        </>
      ),
    },
  } satisfies Record<SectionId, { className: string; content: ReactNode }>;

  return (
    <LandingTour>
      {sections.map(({ id }) => (
        <section
          key={id}
          id={id}
          className={chapters[id].className}
          aria-labelledby={id + '-heading'}
          tabIndex={-1}
        >
          {chapters[id].content}
        </section>
      ))}
    </LandingTour>
  );
}
