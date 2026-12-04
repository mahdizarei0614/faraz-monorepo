import 'server-only';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { adminText, resolveAdminLocale } from './admin-words';
import { getWebsiteValues } from '@faraz/api-client';
import { adminBlogApi } from '../posts/blog-api';
import { type ContentValues } from '@faraz/contracts';
export const adminWebsiteValues = cache(async (): Promise<ContentValues> =>
  getWebsiteValues(adminBlogApi()).catch(() => ({})),
);
export const readAdminLocale = cache(async () => {
  const saved = (await cookies()).get('faraz-admin-locale')?.value;
  const locale = resolveAdminLocale(
    saved,
    (await headers()).get('accept-language'),
  );
  return {
    locale,
    t: (value: string) => adminText(locale, value),
  };
});
