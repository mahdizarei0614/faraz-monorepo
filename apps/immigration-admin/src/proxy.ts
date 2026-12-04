import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';

import { adminText, resolveAdminLocale } from './features/i18n/admin-words';

export function proxy(request: NextRequest) {
  const locale = resolveAdminLocale(
    request.cookies.get('faraz-admin-locale')?.value,
    request.headers.get('accept-language'),
  );
  const password = process.env.BLOG_ADMIN_PASSWORD;
  if (!password) {
    if (!process.env.RAILWAY_ENVIRONMENT) return NextResponse.next();
    return new NextResponse(
      adminText(locale, 'Admin password is unavailable.'),
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      },
    );
  }

  const authorization = request.headers.get('authorization');
  const expected =
    'Basic ' + Buffer.from(`editor:${password}`).toString('base64');
  const hash = (value: string) => createHash('sha256').update(value).digest();
  if (authorization && timingSafeEqual(hash(authorization), hash(expected))) {
    const response = NextResponse.next();
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }

  return new NextResponse(adminText(locale, 'Sign in to Faraz Admin.'), {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Faraz Blog", charset="UTF-8"',
      'Cache-Control': 'no-store',
    },
  });
}

export const config = { matcher: '/((?!_next/static/|healthz$).*)' };
