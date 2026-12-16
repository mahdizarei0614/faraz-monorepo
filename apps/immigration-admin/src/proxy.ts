import { NextResponse, type NextRequest } from 'next/server';
import { adminAuthFailure } from './features/auth/admin-auth';

export function proxy(request: NextRequest) {
  const failure = adminAuthFailure(request);
  if (failure) return failure;

  const response = NextResponse.next();
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

// The upload handler applies the same authentication before reading the body.
export const config = {
  matcher: '/((?!_next/static/|healthz$|posts/upload/?$).*)',
};
