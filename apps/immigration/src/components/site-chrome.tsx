'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SiteNavigation } from './site-navigation';
import { LanguageSwitch, useLocale } from '../features/i18n/locale-provider';
export function SiteChrome({ children }: { children: ReactNode }) {
  const { locale, t } = useLocale();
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
            <span className="brand-symbol" aria-hidden="true" />
            <span>
              {t('فراز')}{' '}
              <span className="brand-secondary">{t('بین‌الملل')}</span>
            </span>
          </Link>
          <SiteNavigation />
          <LanguageSwitch />
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="footer-bar">
          <Link href="/#overview" className="footer-brand">
            <span className="brand-symbol" aria-hidden="true" /> {t('فراز')}
          </Link>
          <p className="footer-note">
            {t('مهاجرت تخصصی · علوم آزمایشگاهی و زیست‌علوم پایه')}
          </p>
          <nav className="footer-links" aria-label={t('پابرگ')}>
            <Link href="/contact">{t('ارتباط با ما')}</Link>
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
