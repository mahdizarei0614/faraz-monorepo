'use client';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import Link from 'next/link';
import { useLocale } from '../i18n/locale-provider';
export function normalizeSearch(value: string) {
  return value
    .normalize('NFKC')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\s\u200c]+/g, '')
    .toLocaleLowerCase('fa');
}
type Item = {
  slug: string;
  title: string;
  aliases?: readonly string[];
  code?: string;
  href?: string;
};
type Snapshot = { rect: DOMRect; opacity: string; filter: string };
export function CatalogSearch({
  items,
  base,
  label,
  preview,
}: {
  items: readonly Item[];
  base: string;
  label: string;
  preview?: readonly string[];
}) {
  const { locale, t } = useLocale();
  const id = useId();
  const [query, setQuery] = useState('');
  const grid = useRef<HTMLDivElement>(null);
  const exits = useRef<HTMLDivElement>(null);
  const before = useRef<Map<string, Snapshot>>(new Map());
  const motionRequested = useRef(false);
  const catalog: Item[] =
    base === 'disciplines'
      ? [
          ...items,
          {
            slug: 'another-discipline',
            title: t('رشته شما در فهرست نیست؟'),
            href:
              '/consultation?subject=' +
              encodeURIComponent(t('بررسی رشته‌ای دیگر')),
          },
        ]
      : [...items];
  function results(value: string) {
    const term = normalizeSearch(value);
    const matches = catalog.filter((item) =>
      term
        ? normalizeSearch(
            [item.title, t(item.title), ...(item.aliases ?? [])].join(' '),
          ).includes(term)
        : !preview ||
          preview.includes(item.slug) ||
          item.slug === 'another-discipline',
    );
    if (!term && preview)
      matches.sort(
        (a, b) =>
          (a.slug === 'another-discipline' ? 999 : preview.indexOf(a.slug)) -
          (b.slug === 'another-discipline' ? 999 : preview.indexOf(b.slug)),
      );
    return matches;
  }
  const visible = results(query);
  function search(value: string) {
    const next = new Set(results(value).map((item) => item.slug));
    const bounds = grid.current?.getBoundingClientRect();
    const rtl =
      grid.current && getComputedStyle(grid.current).direction === 'rtl';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    before.current.clear();
    motionRequested.current = true;
    for (const element of grid.current?.querySelectorAll<HTMLElement>(
      '[data-catalog-key]',
    ) ?? []) {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      before.current.set(element.dataset.catalogKey!, {
        rect,
        opacity: style.opacity,
        filter: style.filter,
      });
      gsap.killTweensOf(element);
      if (
        !reduced &&
        bounds &&
        !next.has(element.dataset.catalogKey!) &&
        exits.current
      ) {
        const ghost = element.cloneNode(true) as HTMLElement;
        ghost.removeAttribute('data-catalog-key');
        ghost.setAttribute('aria-hidden', 'true');
        ghost.inert = true;
        Object.assign(ghost.style, {
          position: 'absolute',
          margin: '0',
          inlineSize: `${rect.width}px`,
          blockSize: `${rect.height}px`,
          insetInlineStart: `${rtl ? bounds.right - rect.right : rect.left - bounds.left}px`,
          insetBlockStart: `${rect.top - bounds.top}px`,
          transform: 'none',
        });
        exits.current.append(ghost);
        gsap.to(ghost, {
          opacity: 0,
          y: -10,
          scale: 0.96,
          filter: 'blur(7px)',
          duration: 0.28,
          ease: 'power2.in',
          onComplete: () => ghost.remove(),
        });
      }
      // A search can interrupt the chapter entrance while autoAlpha still hides the link.
      gsap.set(element, { clearProps: 'transform,opacity,visibility,filter' });
    }
    setQuery(value);
  }
  useLayoutEffect(() => {
    if (
      !motionRequested.current ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    for (const element of grid.current?.querySelectorAll<HTMLElement>(
      '[data-catalog-key]',
    ) ?? []) {
      const old = before.current.get(element.dataset.catalogKey!);
      const rect = element.getBoundingClientRect();
      gsap.fromTo(
        element,
        {
          x: old ? old.rect.x - rect.x : 0,
          y: old ? old.rect.y - rect.y : 12,
          opacity: old ? Number(old.opacity) : 0,
          filter: old?.filter ?? 'blur(7px)',
        },
        {
          x: 0,
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.46,
          ease: 'power3.out',
          overwrite: true,
          clearProps: 'transform,opacity,filter',
        },
      );
    }
    before.current.clear();
    motionRequested.current = false;
  }, [query]);
  useLayoutEffect(
    () => () => {
      if (grid.current)
        gsap.killTweensOf(grid.current.querySelectorAll('[data-catalog-key]'));
      if (exits.current) gsap.killTweensOf(exits.current.children);
    },
    [],
  );
  return (
    <div
      data-catalog={base}
      className={`catalog-search ${preview ? 'catalog-preview' : ''}`}
    >
      <label className="search-field" htmlFor={id}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          id={id}
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder={t(label)}
          aria-label={t(label)}
          aria-controls={`${id}-results`}
        />
      </label>
      <div className="catalog-results" data-tour-scroll>
        <div ref={grid} className="catalog-links" id={`${id}-results`}>
          {visible.map((item) => (
            <Link
              key={item.slug}
              data-catalog-key={item.slug}
              className={`catalog-link glass-panel ${item.href ? 'catalog-enquiry' : ''}`}
              href={item.href ?? `/${base}/${item.slug}`}
            >
              {item.code && (
                <span aria-hidden="true" className="country-flag">
                  {String.fromCodePoint(
                    ...[...item.code].map((c) => 127397 + c.charCodeAt(0)),
                  )}
                </span>
              )}
              <span>{t(item.title)}</span>
              <span aria-hidden="true" className="catalog-arrow">
                ↗
              </span>
            </Link>
          ))}
        </div>
        <div ref={exits} className="catalog-exits" aria-hidden="true" />
      </div>
      <p role="status" className="search-status">
        {visible.length
          ? `${visible.length.toLocaleString(locale)} ${locale === 'en' && visible.length === 1 ? 'result' : t('مورد')}`
          : t('نتیجه‌ای یافت نشد.')}
      </p>
    </div>
  );
}
