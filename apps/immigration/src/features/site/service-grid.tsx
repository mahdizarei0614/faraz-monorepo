'use client';

import Link from 'next/link';
import { serviceIcons } from '@faraz/contracts';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useLocale } from '../i18n/locale-provider';
import './service-grid.css';

function ServiceIcon({ icon }: { icon: string }) {
  return (
    <svg
      className="service-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={serviceIcons[icon]?.path} />
    </svg>
  );
}

export function ServiceGrid({ catalog = false }: { catalog?: boolean }) {
  const { content, t } = useLocale();
  const id = useId();
  const grid = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const service = content.services.find((item) => item.slug === slug);

  // Older catalog links use /services#slug. Open that service directly and
  // keep browser history navigation in sync with the native dialog.
  useEffect(() => {
    function followLocation() {
      const hash = location.hash.slice(1);
      const button =
        catalog &&
        Array.from(grid.current?.querySelectorAll('button') ?? []).find(
          (item) => item.value === hash,
        );
      if (button) trigger.current = button;
      setSlug(button ? button.value : null);
    }
    followLocation();
    window.addEventListener('hashchange', followLocation);
    window.addEventListener('popstate', followLocation);
    return () => {
      window.removeEventListener('hashchange', followLocation);
      window.removeEventListener('popstate', followLocation);
    };
  }, [catalog]);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!slug) {
      if (element.open) element.close();
      return;
    }
    if (!element.open) element.showModal();
    element.querySelector('.service-dialog-reading')?.scrollTo(0, 0);
  }, [slug]);

  function dismiss() {
    if (catalog && location.hash.slice(1) === slug) {
      history.replaceState(
        history.state,
        '',
        location.pathname + location.search,
      );
    }
    setSlug(null);
  }

  return (
    <>
      <div className="service-grid" ref={grid} data-tour-scroll>
        {content.services.map((item) => (
          <button
            type="button"
            className="service-tile glass-panel"
            key={item.slug}
            value={item.slug}
            aria-haspopup="dialog"
            aria-controls={id}
            aria-label={item.title}
            onClick={(event) => {
              trigger.current = event.currentTarget;
              setSlug(item.slug);
            }}
          >
            <ServiceIcon icon={item.icon} />
            <span className="service-tile-title">{item.title}</span>
            <span className="service-open-arrow" aria-hidden="true" />
            <span className="service-summary">{item.description}</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        id={id}
        className="service-dialog"
        aria-labelledby={id + '-title'}
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
        onClose={() => {
          if (!dialog.current?.open && !trigger.current?.closest('[inert]'))
            trigger.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dismiss();
        }}
        onWheel={(event) => event.stopPropagation()}
        onTouchStart={(event) => event.stopPropagation()}
        onTouchMove={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        {service && (
          <div className="service-dialog-panel">
            <header className="service-dialog-header">
              <ServiceIcon icon={service.icon} />
              <span>{t('خدمات')}</span>
              <button
                type="button"
                className="service-dialog-close"
                aria-label={t('بستن')}
                onClick={dismiss}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="m5 5 10 10M15 5 5 15"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </header>
            <div
              className="service-dialog-reading"
              tabIndex={0}
              role="region"
              aria-labelledby={id + '-title'}
            >
              <h2 id={id + '-title'}>{service.title}</h2>
              <ServiceDescription
                text={service.fullDescription.trim() || service.description}
              />
              <Link
                className="pill-button pill-primary service-contact"
                href={{
                  pathname: '/contact',
                  query: { service: service.slug },
                }}
                onNavigate={dismiss}
              >
                {service.contactLabel.trim() || t('ارتباط با ما')}{' '}
                <span className="service-open-arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

export function ServiceDescription({ text }: { text: string }) {
  return (
    <div className="service-description">
      {text
        .trim()
        .split(/\n\s*\n/)
        .map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
    </div>
  );
}
