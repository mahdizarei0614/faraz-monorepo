import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { LocaleProvider } from '../features/i18n/locale-provider';
import { getRequestLocale } from '../features/i18n/request-locale';
import {
  readWebsiteValues,
  readWebsiteLocale,
} from '../features/i18n/site-content.server';
import { directionFor } from '../features/i18n/messages';
import { SiteChrome } from '../components/site-chrome';
import './globals.css';
import '../features/landing/landing.css';
import '../features/site/site.css';
import '../features/i18n/locale.css';
import './mobile.css';
import './page-motion.css';
import { TerrainProvider } from '../features/terrain/terrain';
export async function generateMetadata(): Promise<Metadata> {
  const { content: c, t } = await readWebsiteLocale();
  return {
    title: {
      default: c.hero.title,
      template: `%s · ${t('فراز')}`,
    },
    description: c.servicesIntro,
  };
}
export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const locale = await getRequestLocale();
  return (
    // Explicitly opt the root out so React keeps the native snapshot viewport
    // full-size in RTL as well as LTR. The terrain and header stay interactive.
    <html
      lang={locale}
      dir={directionFor(locale)}
      style={{ viewTransitionName: 'none' }}
    >
      <body>
        <LocaleProvider
          initialLocale={locale}
          values={await readWebsiteValues()}
        >
          <TerrainProvider>
            <SiteChrome>{children}</SiteChrome>
          </TerrainProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
