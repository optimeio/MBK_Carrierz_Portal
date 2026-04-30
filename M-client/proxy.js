import { NextResponse } from 'next/server';

// Routes that require authentication
const PROTECTED_PREFIXES = [
  '/dashboard',
  '/trainer',
  '/spoc',
  '/accountant',
  '/chat',
];

// Routes that authenticated users should not revisit
const AUTH_ROUTES = ['/login', '/signup', '/trainer-signup', '/forgot-password'];
const SESSION_COOKIE = 'portal_session';
const ROLE_COOKIE = 'portal_role';
const REFRESH_COOKIE = 'refreshToken';

const normalizeRole = (value = '') =>
  String(value || '').trim().toLowerCase().replace(/[\s_-]+/g, '');

const getDashboardRouteByRole = (roleValue = '') => {
  const normalizedRole = normalizeRole(roleValue);

  if (normalizedRole.includes('trainer')) return '/trainer/dashboard';
  if (normalizedRole.includes('spoc')) return '/spoc/dashboard';
  return '/dashboard';
};

const matchRoutePrefix = (pathname, prefix) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export function proxy(request) {
  const { pathname } = request.nextUrl;

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  const portalSession = request.cookies.get(SESSION_COOKIE)?.value;
  const portalRole = request.cookies.get(ROLE_COOKIE)?.value || '';
  const hasRefreshSession = Boolean((refreshToken || '').trim());
  const hasPortalSession = portalSession === '1';
  const hasAuthSession = hasRefreshSession;

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    matchRoutePrefix(pathname, prefix)
  );

  const isAuthRoute = AUTH_ROUTES.some((route) =>
    matchRoutePrefix(pathname, route)
  );

  if (isProtected && !hasAuthSession) {
    const loginPopupUrl = new URL('/', request.url);
    loginPopupUrl.searchParams.set('login', 'true');
    return NextResponse.redirect(loginPopupUrl);
  }

  if (isAuthRoute && hasAuthSession) {
    return NextResponse.redirect(
      new URL(getDashboardRouteByRole(portalRole), request.url)
    );
  }

  // If old client cookie remains but server refresh cookie is missing,
  // clear stale client-side auth hints.
  if (hasPortalSession && !hasRefreshSession) {
    const response = NextResponse.next();
    response.cookies.set(SESSION_COOKIE, '', { maxAge: 0, path: '/' });
    response.cookies.set(ROLE_COOKIE, '', { maxAge: 0, path: '/' });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|logos|.*\\.png|.*\\.svg|.*\\.ico).*)',
  ],
};
