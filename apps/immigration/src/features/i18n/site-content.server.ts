import 'server-only';
import { cache } from 'react';
import { getWebsiteValues } from '@faraz/api-client';
import {
  websiteContent,
  websiteText,
  type ContentValues,
} from '@faraz/contracts';
import { publicBlogApi } from '../blog/blog-api';
import { getRequestLocale } from './request-locale';

export const readWebsiteValues = cache(async (): Promise<ContentValues> =>
  getWebsiteValues(publicBlogApi()).catch(() => ({})),
);
// Guide edits are applied on the server to the individual page pair.
export const readSharedWebsiteValues = cache(async (): Promise<ContentValues> =>
  Object.fromEntries(
    Object.entries(await readWebsiteValues()).filter(
      ([id]) => !id.startsWith('guides/'),
    ),
  ),
);
export const readWebsiteLocale = cache(async () => {
  const [values, locale] = await Promise.all([
    readSharedWebsiteValues(),
    getRequestLocale(),
  ]);
  return {
    locale,
    content: websiteContent(locale, values),
    t: (text: string) => websiteText(text, locale, values),
  };
});
