import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const AUTH_COOKIE_NAME = 'auth_token';
const JWT_SECRET =
  process.env.JWT_SECRET ||
  'default_super_secret_jwt_key_feedback_tracker_min_32_characters_long';

const secretKey = new TextEncoder().encode(JWT_SECRET);

// Protected route prefixes
const PROTECTED_PATHS = [
  '/dashboard',
  '/feedback',
  '/feedbacks',
  '/actions',
  '/insights',
];

// Auth route paths
const AUTH_PATHS = ['/login', '/register'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;

  let isValid = false;
  if (token) {
    try {
      await jwtVerify(token, secretKey);
      isValid = true;
    } catch {
      isValid = false;
    }
  }

  const isProtectedPath = PROTECTED_PATHS.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const isAuthPath = AUTH_PATHS.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  // If trying to access protected route without valid session, redirect to login
  if (isProtectedPath && !isValid) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If already logged in and visiting login/register, redirect to dashboard
  if (isAuthPath && isValid) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/feedback/:path*',
    '/feedbacks/:path*',
    '/actions/:path*',
    '/insights/:path*',
    '/login',
    '/register',
  ],
};
