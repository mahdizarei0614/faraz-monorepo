'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SiteNavigation } from './site-navigation';
import { LanguageSwitch, useLocale } from '../features/i18n/locale-provider';
import { SiteImage } from '../features/images/site-image';
export function SiteChrome({ children }: { children: ReactNode }) {
  const { locale, t, content } = useLocale();
  const phone = content.contact.channels.find(({ href }) =>
    href.startsWith('tel:'),
  );
  const email = content.contact.channels.find(({ href }) =>
    href.startsWith('mailto:'),
  );
  return (
    <>
      <a href="#main-content" className="skip-link">
        {t('رفتن به محتوا')}
      </a>
      <header className="site-header">
        <div className="site-bar">
          {/* Each glass surface keeps its physical edge when the reading order flips. */}
          <div
            className="toolbar-glass"
            key={locale === 'fa' ? 'east' : 'west'}
          >
            <Link
              href={content.links.home}
              className="brand"
              aria-label={t('صفحه اصلی فراز')}
            >
              <SiteImage
                className="brand-symbol"
                src={content.images.headerLogo}
                alt=""
                width={38}
                height={38}
              />
              <span className="brand-full-name">{t('دپارتمان بین الملل')}</span>
              <span className="brand-short-name">{t('فراز')}</span>
            </Link>
          </div>
          <SiteNavigation key="nav" />
          <div
            className="toolbar-glass"
            key={locale === 'fa' ? 'west' : 'east'}
          >
            <LanguageSwitch />
          </div>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="footer-bar">
          <Link href={content.links.home} className="footer-brand">
            <SiteImage
              className="brand-symbol"
              src={content.images.footerLogo}
              alt=""
              width={36}
              height={36}
            />{' '}
            {t('فراز')}
          </Link>
          <p className="footer-note">{content.contact.follow}</p>
          <nav className="footer-links" aria-label={t('پابرگ')}>
            <Link href={content.links.contact}>{t('ارتباط با ما')}</Link>
            {phone && <a href={phone.href}>{t('تماس مستقیم')}</a>}
            {email && <a href={email.href}>{t('ایمیل')}</a>}
            <Link
              href={content.links.home}
              className="footer-top"
              aria-label={t('بازگشت به بالا')}
            >
              <span aria-hidden="true">↑</span>
            </Link>
          </nav>
        </div>
      </footer>
      <span className="visually-hidden" role="status" aria-live="polite">
        {t('زبان فارسی')}
      </span>
    </>
  );
}
