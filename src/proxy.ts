import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from '@/engine/auth/session';

/**
 * Next.js 16 proxy.ts:
 * - Protects /admin/* (except /admin/login).
 * - Protects ALL HTTP methods (GET, POST, PATCH, DELETE) on /api/events/* and /api/qr/verify.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');
  const isProtectedApi =
    pathname === '/api/events' ||
    pathname.startsWith('/api/events/') ||
    pathname === '/api/qr/verify';

  if (!isAdminPage && !isProtectedApi) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token);

  if (!session) {
    if (isProtectedApi) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/events/:path*', '/api/events', '/api/qr/verify'],
};
