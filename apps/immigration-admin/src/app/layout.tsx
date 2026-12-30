import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import icon from './faraz-icon.webp';
import { AdminLocaleProvider } from '@/features/i18n/admin-locale';
import {
  readAdminLocale,
  adminWebsiteValues,
} from '@/features/i18n/admin-locale.server';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readAdminLocale();
  return {
    icons: { icon: icon.src },
    title: {
      default: t('Faraz Immigration Admin'),
      template: '%s · ' + t('Faraz Immigration Admin'),
    },
    description: t('Operations dashboard for Faraz Immigration.'),
  };
}
export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { locale } = await readAdminLocale();
  return (
    <html lang={locale} dir={locale === 'fa' ? 'rtl' : 'ltr'}>
      <body>
        <AdminLocaleProvider
          initial={locale}
          values={await adminWebsiteValues()}
        >
          {children}
        </AdminLocaleProvider>
      </body>
    </html>
  );
}
