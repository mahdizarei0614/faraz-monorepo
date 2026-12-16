import { createHash, timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { adminText, resolveAdminLocale } from '../i18n/admin-words';

export function adminAuthFailure(request: NextRequest) {
  const password = process.env.BLOG_ADMIN_PASSWORD;
  if (!password && !process.env.RAILWAY_ENVIRONMENT) return null;

  if (password) {
    const authorization = request.headers.get('authorization');
    const expected =
      'Basic ' + Buffer.from(`editor:${password}`).toString('base64');
    const hash = (value: string) => createHash('sha256').update(value).digest();
    if (authorization && timingSafeEqual(hash(authorization), hash(expected)))
      return null;
  }

  const locale = resolveAdminLocale(
    request.cookies.get('faraz-admin-locale')?.value,
    request.headers.get('accept-language'),
  );
  if (!password) {
    return new Response(adminText(locale, 'Admin password is unavailable.'), {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  return new Response(adminText(locale, 'Sign in to Faraz Admin.'), {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Faraz Blog", charset="UTF-8"',
      'Cache-Control': 'no-store',
    },
  });
}
