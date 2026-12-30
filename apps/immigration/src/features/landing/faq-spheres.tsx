'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '../i18n/locale-provider';
import { roadmapSteps } from '../guides/guide-types';
import { useRouter } from 'next/navigation';
import { faqSphereChangeEvent } from './sections';
export function FaqSpheres() {
  const { content: siteContent, t } = useLocale();
  const [active, setActive] = useState<number>();
  const router = useRouter();
  const lastPointer = useRef('');
  useEffect(() => {
    window.dispatchEvent(new Event(faqSphereChangeEvent));
  }, [active]);
  return (
    <ul className="faq-spheres">
      {siteContent.roadmap.spheres.map((sphere, index) => {
        const open = active === index;
        return (
          <li
            key={index}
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
              onPointerDown={(e) => {
                // WebKit can label the click synthesized from a finger tap as a mouse click.
                lastPointer.current = e.pointerType;
              }}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) setActive(index);
              }}
              onClick={(e) => {
                if (e.detail === 0 || lastPointer.current === 'mouse' || open) {
                  router.push('/roadmap/' + roadmapSteps[index]);
                } else {
                  setActive(open ? undefined : index);
                }
              }}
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
              <Link href={'/roadmap/' + roadmapSteps[index]}>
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
