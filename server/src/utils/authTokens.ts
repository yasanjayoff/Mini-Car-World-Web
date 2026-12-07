import crypto from 'node:crypto';
import type { Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { UserRole } from '../models/User.js';

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  tokenVersion: number;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  tokenVersion: number;
  rememberMe: boolean;
  type: 'refresh';
}

export function hashOpaqueToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(24).toString('hex');
}

export function signAccessToken(user: {
  id: string;
  role: UserRole;
  tokenVersion: number;
}): string {
  const payload: AccessTokenPayload = {
    sub: user.id,
    role: user.role,
    tokenVersion: user.tokenVersion,
    type: 'access',
  };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function signRefreshToken(
  user: { id: string; tokenVersion: number },
  rememberMe = false,
): string {
  const payload: RefreshTokenPayload = {
    sub: user.id,
    tokenVersion: user.tokenVersion,
    rememberMe,
    type: 'refresh',
  };
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: (rememberMe ? '30d' : env.JWT_REFRESH_EXPIRES_IN) as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
  if (decoded.type !== 'access') {
    throw new Error('Invalid access token type');
  }
  return decoded;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid refresh token type');
  }
  return decoded;
}

export function setCsrfCookie(res: Response, csrfToken: string): void {
  const isProd = env.NODE_ENV === 'production';
  res.cookie('mcw_csrf', csrfToken, {
    httpOnly: false,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
  csrfToken: string,
  rememberMe = false,
): void {
  const isProd = env.NODE_ENV === 'production';

  res.cookie('mcw_access', accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: 15 * 60 * 1000,
  });

  res.cookie('mcw_refresh', refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/api/auth',
    maxAge: (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000,
  });

  setCsrfCookie(res, csrfToken);
}

export function clearAuthCookies(res: Response): void {
  const isProd = env.NODE_ENV === 'production';
  res.clearCookie('mcw_access', { httpOnly: true, sameSite: 'lax', secure: isProd, path: '/' });
  res.clearCookie('mcw_refresh', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/api/auth',
  });
}
