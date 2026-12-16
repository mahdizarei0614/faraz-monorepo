'use client';
import { useId, useRef } from 'react';
import { useLocale } from '../i18n/locale-provider';
import { ContactForm } from '../landing/contact-form';
import { sectionScenes } from '../landing/sections';
import { SitePage } from './site-parts';
import { ServiceGrid } from './service-grid';
import './services-page.css';

export function ServicesPage() {
  const { content, t } = useLocale();
  const page = content.servicesPage;
  const dialog = useRef<HTMLDialogElement>(null);
  const formTitle = useId();
  const quotes = page.experiences.filter(
    (entry) => entry.quote.trim() && entry.author.trim(),
  );

  return (
    <SitePage
      title={page.title}
      intro={content.servicesIntro}
      scene={sectionScenes.services}
    >
      <div className="services-catalog">
        <div className="services-introduction">
          {page.paragraphs.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
        <section className="services-stats glass-panel">
          <p className="eyebrow">{page.statsLabel}</p>
          <h2>{page.statsTitle}</h2>
          <dl>
            {page.stats.map((stat) => (
              <div key={stat.id}>
                <dt>{stat.label}</dt>
                <dd>
                  <bdi dir="ltr">{stat.value}</bdi>
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <ServiceGrid catalog />
        {quotes.length > 0 && (
          <section>
            <h2>{page.experiencesTitle}</h2>
            <div className="service-quotes">
              {quotes.map(({ id, quote, author }) => (
                <figure className="glass-panel" key={id}>
                  <blockquote>{quote}</blockquote>
                  <figcaption>{author}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
        <section className="service-invitation glass-panel">
          <p className="eyebrow">{page.closingLabel}</p>
          <h2>{page.closingTitle}</h2>
          <p>{page.closingText}</p>
          <button
            type="button"
            className="pill-button pill-primary"
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            {page.closingAction}
          </button>
        </section>
      </div>
      <dialog
        ref={dialog}
        className="service-dialog"
        aria-labelledby={formTitle}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="service-dialog-panel">
          <header className="service-dialog-header">
            <h2 id={formTitle}>{page.closingAction}</h2>
            <button
              type="button"
              className="service-dialog-close"
              aria-label={t('بستن')}
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </header>
          <div className="service-dialog-reading">
            <ContactForm consultation />
          </div>
        </div>
      </dialog>
    </SitePage>
  );
}
