'use client';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SiteNavigation } from './site-navigation';
import { LanguageSwitch, useLocale } from '../features/i18n/locale-provider';
export function SiteChrome({ children }: { children: ReactNode }) {
  const { locale, t, content } = useLocale();
  const phone = content.contact.channels.find(({ href }) =>
    href.startsWith('tel:'),
  );
  return (
    <>
      <a href="#main-content" className="skip-link">
        {t('رفتن به محتوا')}
      </a>
      <header className="site-header">
        <div className="site-bar">
          <Link
            href="/#overview"
            className="brand"
            aria-label={t('صفحه اصلی فراز')}
          >
            <Image
              className="brand-symbol"
              src="/images/faraz-mark.webp"
              alt=""
              width={38}
              height={38}
            />
            <span className="brand-full-name">{t('دپارتمان بین الملل')}</span>
            <span className="brand-short-name">{t('فراز')}</span>
          </Link>
          <SiteNavigation />
          <LanguageSwitch />
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="footer-bar">
          <Link href="/#overview" className="footer-brand">
            <Image
              className="brand-symbol"
              src="/images/faraz-emblem.webp"
              alt=""
              width={36}
              height={36}
            />{' '}
            {t('فراز')}
          </Link>
          <p className="footer-note">{content.contact.follow}</p>
          <nav className="footer-links" aria-label={t('پابرگ')}>
            <Link href="/contact">{t('ارتباط با ما')}</Link>
            {phone && <a href={phone.href}>{t('تماس مستقیم')}</a>}
            <a href="mailto:info@farazinternational.com">{t('ایمیل')}</a>
            <Link
              href="/#overview"
              className="footer-top"
              aria-label={t('بازگشت به بالا')}
            >
              <span aria-hidden="true">↑</span>
            </Link>
          </nav>
        </div>
      </footer>
      <span className="visually-hidden" role="status" aria-live="polite">
        {locale === 'fa' ? 'زبان فارسی' : 'English language'}
      </span>
    </>
  );
}
