'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { useLocale } from '../features/i18n/locale-provider';
import { navigation } from '../features/i18n/messages';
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
  const NavLink = onHome ? 'a' : Link;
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
            const label = content.navigation[id];
            return (
              <li
                key={id}
                className={id === 'overview' ? 'nav-home' : undefined}
              >
                <NavLink
                  href={`${onHome ? '' : '/'}#${id}`}
                  aria-current={
                    onHome && active === id ? 'location' : undefined
                  }
                  onClick={() => setOpen(false)}
                >
                  {label}
                </NavLink>
              </li>
            );
          },
        )}
      </ul>
    </nav>
  );
}
