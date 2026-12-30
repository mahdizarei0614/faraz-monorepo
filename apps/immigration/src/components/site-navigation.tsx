'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { useLocale } from '../features/i18n/locale-provider';
import { navigation } from '../features/i18n/messages';
import {
  homepageSectionForPath,
  servicesHref,
} from '../features/landing/homepage-navigation';
import { sectionChangeEvent } from '../features/landing/sections';

function subscribeToSection(listener: () => void) {
  window.addEventListener(sectionChangeEvent, listener);
  return () => window.removeEventListener(sectionChangeEvent, listener);
}

function currentSection() {
  return (
    document.querySelector<HTMLElement>('.landing-tour')?.dataset
      .activeSection ?? 'overview'
  );
}

export function SiteNavigation() {
  const { content, t } = useLocale();
  const pathname = usePathname();
  const onHome = pathname === '/';
  const search = useSearchParams();
  const inServices =
    pathname === '/services' || pathname.startsWith('/services/');
  const active = useSyncExternalStore(
    subscribeToSection,
    currentSection,
    () => 'overview',
  );
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function dismissFromOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !nav.current?.contains(event.target) &&
        !(
          event.target instanceof Element &&
          event.target.closest('.language-switch')
        )
      ) {
        setOpen(false);
      }
    }

    function dismissWithEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }

    document.addEventListener('pointerdown', dismissFromOutside);
    document.addEventListener('keydown', dismissWithEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissFromOutside);
      document.removeEventListener('keydown', dismissWithEscape);
    };
  }, [open]);

  return (
    <nav
      ref={nav}
      aria-label={t('بخش‌های وب‌سایت')}
      className="section-nav"
      data-open={open}
    >
      <button
        ref={trigger}
        type="button"
        className="section-nav-trigger"
        aria-controls="section-links"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <span className="section-nav-caption">
          {t('فهرست')}
          <span className="nav-chevron" aria-hidden="true" />
        </span>
      </button>
      <ul id="section-links" className="section-links">
        {[{ id: 'overview', fa: 'خانه', en: 'Home' }, ...navigation].map(
          ({ id }) => {
            const isServices = id === 'services';
            const direct = id === 'opportunities';
            const NavLink = onHome && !isServices && !direct ? 'a' : Link;
            const href = direct
              ? '/opportunities'
              : isServices
                ? servicesHref(
                    onHome
                      ? active
                      : homepageSectionForPath(pathname, search.get('from')),
                  )
                : `${onHome ? '' : '/'}#${id}`;
            const label = content.navigation[id];
            return (
              <li
                key={id}
                className={id === 'overview' && onHome ? 'nav-home' : undefined}
              >
                <NavLink
                  href={href}
                  aria-current={
                    direct && pathname === '/opportunities'
                      ? 'page'
                      : isServices && inServices
                        ? pathname === '/services'
                          ? 'page'
                          : 'location'
                        : onHome && active === id
                          ? 'location'
                          : undefined
                  }
                  onClick={() => setOpen(false)}
                >
                  {label}
                  {(isServices || direct) && (
                    <svg
                      className="nav-link-symbol"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                  )}
                </NavLink>
              </li>
            );
          },
        )}
      </ul>
    </nav>
  );
}
