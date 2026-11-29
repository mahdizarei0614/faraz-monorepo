'use client';
import type { Opportunity } from '@faraz/contracts';
import { useLocale } from '../features/i18n/locale-provider';
import Image from 'next/image';
import Link from 'next/link';
import { ContactForm } from '../features/landing/contact-form';
import { FaqSpheres } from '../features/landing/faq-spheres';
import { StoryPicker } from '../features/landing/story-picker';
import { LandingTour } from '../features/landing/landing-tour';
import { CatalogSearch } from '../features/site/catalog-search';
import {
  ServiceGrid,
  PathwayGrid,
  ContactChannels,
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
  return (
    <LandingTour>
      <section
        id="overview"
        className="hero"
        aria-labelledby="overview-heading"
        tabIndex={-1}
      >
        <div className="hero-copy">
          <h1 id="overview-heading" lang={locale}>
            {(locale === 'fa'
              ? ['دپارتمان', 'بین‌المللی', 'فراز']
              : ['Faraz', 'International', 'Department']
            ).map((word, index) => (
              <span key={index}>
                {word}
                {index < 2 ? ' ' : ''}
              </span>
            ))}
          </h1>
          <p>{c.hero.description}</p>
          <div className="hero-actions">
            <ConsultationLink>{c.hero.primary}</ConsultationLink>
            <Link className="pill-button pill-secondary" href="/roadmap">
              {c.hero.secondary}
            </Link>
          </div>
        </div>
      </section>
      <section
        id="services"
        className="landing-section services-section"
        aria-labelledby="services-heading"
        tabIndex={-1}
      >
        <div className="section-heading">
          <p className="eyebrow">{t('تخصص، در هر قدم')}</p>
          <h2 id="services-heading">{t('خدمات')}</h2>
          <Link className="section-all" href="/services">
            {t('همه خدمات')} ↗
          </Link>
          <p>{c.servicesIntro}</p>
        </div>
        <ServiceGrid />
      </section>
      <section
        id="disciplines"
        className="landing-section catalog-section"
        aria-labelledby="disciplines-heading"
        tabIndex={-1}
      >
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
          href="/disciplines"
          className="pill-button pill-secondary section-more"
        >
          {t('مشاهده همه رشته‌ها')} <span aria-hidden="true">↗</span>
        </Link>
      </section>
      <section
        id="about"
        className="landing-section stories-section"
        aria-labelledby="about-heading"
        tabIndex={-1}
      >
        <div className="stories-intro">
          <div className="section-heading">
            <h2 id="about-heading">{c.about.title}</h2>
            <p>{c.about.subtitle}</p>
          </div>
          <div className="story-scene" data-webgl-anchor aria-hidden="true" />
        </div>
        <div className="story-card">
          <div className="story-photo">
            <Image
              src="/images/laboratory-reference.webp"
              alt={t('تصویر مفهومی فضای آموزش علوم آزمایشگاهی')}
              fill
              sizes="(max-width:720px) 100vw, 48vw"
            />
            <span className="photo-caption">
              {t('علوم آزمایشگاهی و زیست‌علوم پایه')}
            </span>
          </div>
          <StoryPicker />
        </div>
      </section>
      <section
        id="pathways"
        className="landing-section pathways-section"
        aria-labelledby="pathways-heading"
        tabIndex={-1}
      >
        <div className="section-heading">
          <h2 id="pathways-heading">{t('مسیرهای تحت پوشش')}</h2>
          <Link className="section-all" href="/pathways">
            {t('همه مسیرها')} ↗
          </Link>
        </div>
        <div className="pathway-scene" data-webgl-anchor aria-hidden="true" />
        <PathwayGrid preview />
      </section>
      <section
        id="countries"
        className="landing-section catalog-section"
        aria-labelledby="countries-heading"
        tabIndex={-1}
      >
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
          href="/countries"
          className="pill-button pill-secondary section-more"
        >
          {t('مشاهده همه کشورها')} <span aria-hidden="true">↗</span>
        </Link>
      </section>
      <section
        id="opportunities"
        className="landing-section"
        aria-labelledby="opportunities-heading"
        tabIndex={-1}
      >
        <div className="section-heading">
          <h2 id="opportunities-heading">{c.opportunities.title}</h2>
          <p>{c.opportunities.intro}</p>
        </div>
        <OpportunityList entries={opportunities} preview />
        <Link
          className="pill-button pill-secondary section-more"
          href="/opportunities"
        >
          {c.opportunities.action} ↗
        </Link>
      </section>
      <section
        id="faq"
        className="landing-section faq-section"
        aria-labelledby="faq-heading"
        tabIndex={-1}
      >
        <div className="section-heading">
          <h2 id="faq-heading">{c.roadmap.title}</h2>
          <p>{c.roadmap.intro}</p>
        </div>
        <FaqSpheres />
      </section>
      <section
        id="blog"
        className="landing-section blog-section"
        aria-labelledby="blog-heading"
        tabIndex={-1}
      >
        <div className="section-heading">
          <h2 id="blog-heading">{c.knowledge.title}</h2>
          <p>{c.knowledge.intro}</p>
        </div>
        <RegionCards />
        <Link className="pill-button pill-secondary blog-more" href="/blog">
          {t('مشاهده بیشتر')} ↗
        </Link>
      </section>
      <section
        id="contact"
        className="landing-section contact-section"
        aria-labelledby="contact-heading"
        tabIndex={-1}
      >
        <div className="contact-card">
          <div className="section-heading">
            <h2 id="contact-heading">{c.contact.imageTitle}</h2>
            <p>{c.contact.homeIntro}</p>
            <ContactChannels />
            <ConsultationLink />
          </div>
          <ContactForm />
        </div>
      </section>
    </LandingTour>
  );
}
