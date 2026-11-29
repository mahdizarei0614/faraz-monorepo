import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { isLocale, localeCookie } from './messages';
export const getRequestLocale = cache(async () => {
  const value = (await cookies()).get(localeCookie)?.value;
  return isLocale(value) ? value : 'fa';
});
