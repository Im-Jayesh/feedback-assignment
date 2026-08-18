import { NextRequest } from 'next/server';
import { verifyToken, TokenPayload } from './jwt';
import prisma from '../db';

export const AUTH_COOKIE_NAME = 'auth_token';

export async function getCurrentUserFromRequest(
  req: NextRequest
): Promise<TokenPayload | null> {
  // 1. Try Bearer header
  const authHeader =
    req.headers.get('authorization') || req.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const payload = await verifyToken(token);
    if (payload) return payload;
  }

  // 2. Try Cookie
  const cookie = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (cookie) {
    const payload = await verifyToken(cookie);
    if (payload) return payload;
  }

  return null;
}

export async function getAuthenticatedUser(req: NextRequest) {
  const tokenPayload = await getCurrentUserFromRequest(req);
  if (!tokenPayload) return null;

  const user = await prisma.user.findUnique({
    where: { id: tokenPayload.userId },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  return user;
}
