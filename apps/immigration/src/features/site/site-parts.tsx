'use client';
import { useLocale } from '../i18n/locale-provider';
import { ContactIcon } from './contact-icon';
import { consultationHref } from '@faraz/contracts';
import Link from 'next/link';
import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { sectionScenes } from '../landing/sections';
import { InnerPage } from '../terrain/terrain';
import { ContactForm } from '../landing/contact-form';
import { HomepageReturnLink } from '../../components/homepage-return-link';
import '../landing/landing.css';
import './site.css';
export function SitePage({
  title,
  intro,
  children,
  scene,
  centerHeading = false,
  showEyebrow = true,
  headingArt,
}: {
  title: string;
  intro?: string | ReactElement;
  children: ReactNode;
  scene: number;
  centerHeading?: boolean;
  showEyebrow?: boolean;
  headingArt?: ReactElement;
}) {
  const { content: c } = useLocale();
  return (
    <InnerPage scene={scene} id="main-content" className="site-page">
      {scene === sectionScenes.opportunities && (
        <div
          className="opportunity-scene"
          data-webgl-anchor
          aria-hidden="true"
        />
      )}
      <HomepageReturnLink />
      <header
        className={[
          'page-heading',
          centerHeading && 'page-heading-centered',
          headingArt && 'contact-heading',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {headingArt}
        {showEyebrow && <p className="eyebrow">{c.hero.title}</p>}
        <h1>{title}</h1>
        {typeof intro === 'string' ? (
          <p className={intro.includes('\n') ? 'formatted-copy' : undefined}>
            {intro}
          </p>
        ) : (
          intro
        )}
      </header>
      {children}
    </InnerPage>
  );
}
export function ServiceGrid() {
  const { content: c, locale } = useLocale();
  return (
    <div className="service-grid" data-tour-scroll>
      {c.services.map((s, i) => (
        <Link
          key={s.slug}
          className="service-tile glass-panel"
          href={`/services#${s.slug}`}
        >
          <span className="tile-index" aria-hidden="true">
            {(i + 1).toLocaleString(locale, { minimumIntegerDigits: 2 })}
          </span>
          <h3>{s.title}</h3>
          <p className="formatted-copy">{s.description}</p>
          <span className="tile-arrow" aria-hidden="true">
            ↗
          </span>
        </Link>
      ))}
    </div>
  );
}
export function PathwayGrid({ preview = false }: { preview?: boolean }) {
  const { content: c, t, locale } = useLocale();
  const grid = useRef<HTMLDivElement>(null);
  const selected = useRef(0);
  const [index, setIndex] = useState(0);
  function align(next: number, behavior: ScrollBehavior = 'smooth') {
    const element = grid.current;
    const card = element?.children[next];
    if (!element || !(card instanceof HTMLElement)) return;
    selected.current = next;
    setIndex(next);
    const bounds = element.getBoundingClientRect();
    const rect = card.getBoundingClientRect();
    const rtl = getComputedStyle(element).direction === 'rtl';
    element.scrollTo({
      left:
        element.scrollLeft +
        (rtl ? rect.right - bounds.right : rect.left - bounds.left),
      behavior,
    });
  }
  useLayoutEffect(() => {
    if (preview && matchMedia('(max-width:720px)').matches)
      align(selected.current, 'instant');
  }, [locale, preview]);
  return (
    <div className={preview ? 'pathway-preview' : ''}>
      <div
        ref={grid}
        className="pathway-grid"
        onScroll={() => {
          if (
            !preview ||
            document.documentElement.dataset.localeChanging === 'true' ||
            !grid.current
          )
            return;
          const bounds = grid.current.getBoundingClientRect();
          const rtl = getComputedStyle(grid.current).direction === 'rtl';
          let closest = 0;
          let gap = Infinity;
          Array.from(grid.current.children).forEach((element, i) => {
            const rect = element.getBoundingClientRect();
            const distance = Math.abs(
              rtl ? rect.right - bounds.right : rect.left - bounds.left,
            );
            if (distance < gap) {
              closest = i;
              gap = distance;
            }
          });
          selected.current = closest;
          setIndex(closest);
        }}
      >
        {c.pathways.map((p, i) => (
          <Link
            key={p.slug}
            href={`/pathways/${p.slug}`}
            className="pathway-card"
            data-symbol={['study', 'work', 'family'][i]}
          >
            <span className="pathway-icon" aria-hidden="true">
              <span />
            </span>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <ul>
              {p.tags.map((tag, i) => (
                <li key={i}>{tag}</li>
              ))}
            </ul>
            <span className="card-cta">{t('مشاهده جزئیات')} ↗</span>
          </Link>
        ))}
      </div>
      {preview && (
        <div className="pathway-preview-controls">
          <button
            type="button"
            onClick={() => align(Math.max(0, index - 1))}
            disabled={index === 0}
            aria-label={t('مسیر قبلی')}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <span aria-live="polite">
            {(index + 1).toLocaleString(locale)} /{' '}
            {c.pathways.length.toLocaleString(locale)}
          </span>
          <button
            type="button"
            onClick={() => align(Math.min(c.pathways.length - 1, index + 1))}
            disabled={index === c.pathways.length - 1}
            aria-label={t('مسیر بعدی')}
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      )}
    </div>
  );
}
export function ContactEmblemAnchor() {
  const { content } = useLocale();
  return (
    <span
      className="contact-emblem"
      style={
        {
          '--emblem-image': 'url("' + content.images.contactEmblem + '")',
        } as import('react').CSSProperties
      }
      data-webgl-anchor
      aria-hidden="true"
    />
  );
}

export function ContactIntro() {
  const { content: c } = useLocale();
  const lines = c.contact.intro.split('\n');
  return (
    <p className="contact-intro">
      {lines.map((line, i) => (
        <span key={i}>{line} </span>
      ))}
    </p>
  );
}

export function ContactPanel({ preview = false }: { preview?: boolean }) {
  const { content: c, t } = useLocale();
  const Heading = preview ? 'h3' : 'h2';
  return (
    <div className="contact-card" data-tour-scroll={preview || undefined}>
      <div className="contact-social">
        <Heading>{c.contact.follow}</Heading>
        <p>{t('شبکه‌های اجتماعی')}</p>
        <ContactChannels values={!preview} />
        <ConsultationLink />
      </div>
      <ContactForm />
    </div>
  );
}

function ContactChannels({ values }: { values: boolean }) {
  const { content: c, t } = useLocale();
  return (
    <nav
      className={`contact-channels ${values ? 'with-values' : ''}`}
      aria-label={t('راه‌های ارتباطی')}
    >
      {c.contact.channels.map((channel) => (
        <a
          key={channel.title}
          href={channel.href}
          rel={
            channel.href.startsWith('https:')
              ? 'noopener noreferrer'
              : undefined
          }
        >
          <ContactIcon href={channel.href} />
          <span>{channel.title}</span>
          {values && <bdi>{channel.value}</bdi>}
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </nav>
  );
}
export function ConsultationLink({
  context = {},
  children,
}: {
  context?: Record<string, string>;
  children?: ReactNode;
}) {
  const { t } = useLocale();
  return (
    <Link className="pill-button pill-primary" href={consultationHref(context)}>
      {children ?? t('رزرو مشاوره تخصصی')}
      <span aria-hidden="true">↗</span>
    </Link>
  );
}
