import { NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth/session';
import { withErrorHandler } from '@/lib/api/error-handler';

export const POST = withErrorHandler(async () => {
  const response = NextResponse.json({
    data: { success: true },
    message: 'Logged out successfully',
  });

  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });

  return response;
});
