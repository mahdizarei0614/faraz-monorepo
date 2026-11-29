'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '../i18n/locale-provider';
import { faqSphereChangeEvent } from './sections';
export function FaqSpheres() {
  const { content: siteContent, t } = useLocale();
  const [active, setActive] = useState<number>();
  useEffect(() => {
    window.dispatchEvent(new Event(faqSphereChangeEvent));
  }, [active]);
  return (
    <ul className="faq-spheres">
      {siteContent.roadmap.spheres.map((sphere, index) => {
        const open = active === index;
        return (
          <li
            key={sphere.service}
            className="faq-item"
            data-open={open}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') setActive(index);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') setActive(undefined);
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget))
                setActive(undefined);
            }}
          >
            <button
              type="button"
              className="faq-sphere"
              data-webgl-anchor
              aria-expanded={open}
              aria-controls={`faq-answer-${index}`}
              aria-label={sphere.title}
              onFocus={() => setActive(index)}
              onClick={() => setActive(index)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setActive(undefined);
              }}
            >
              <span className="faq-sphere-fallback" aria-hidden="true" />
            </button>
            <div
              className="faq-answer"
              id={`faq-answer-${index}`}
              aria-hidden={!open}
              inert={!open}
            >
              <h3>{sphere.title}</h3>
              <p>{sphere.description}</p>
              <Link href={`/services/${sphere.service}`}>
                {t('مشاهده جزئیات')} <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <span className="faq-topic" aria-hidden="true">
              {sphere.title}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
