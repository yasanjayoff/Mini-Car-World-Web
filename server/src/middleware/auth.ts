import type { NextFunction, Request, Response } from 'express';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/authTokens.js';

/**
 * Verifies HttpOnly access token cookie and ensures the user is active
 * and the tokenVersion has not been revoked.
 */
export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.mcw_access as string | undefined;
    if (!token) {
      next(new ApiError(401, 'Authentication required'));
      return;
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub)
      .select('name email role isActive tokenVersion')
      .lean();

    if (!user) {
      next(new ApiError(401, 'Account not found'));
      return;
    }
    if (!user.isActive) {
      next(new ApiError(403, 'Account is deactivated. Please contact support.'));
      return;
    }
    if (user.tokenVersion !== payload.tokenVersion) {
      next(new ApiError(401, 'Session expired. Please log in again.'));
      return;
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    };
    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired authentication session'));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new ApiError(401, 'Authentication required'));
    return;
  }
  if (req.user.role !== 'admin') {
    next(new ApiError(403, 'Admin privileges required'));
    return;
  }
  next();
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Double-submit CSRF protection for state-changing requests authenticated via cookies.
 */
export function csrfProtection(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  // Server-to-server signed webhook uses cryptographic gateway signature instead of browser cookies
  if (req.path === '/api/payments/payhere/notify') {
    next();
    return;
  }

  const hasAuthCookie = Boolean(req.cookies?.mcw_access || req.cookies?.mcw_refresh);
  if (!hasAuthCookie) {
    next();
    return;
  }

  const cookieToken = req.cookies?.mcw_csrf as string | undefined;
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    next(new ApiError(403, 'Invalid or missing CSRF token'));
    return;
  }

  next();
}
