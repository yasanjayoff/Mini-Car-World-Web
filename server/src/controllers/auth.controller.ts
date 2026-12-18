import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { env } from '../config/env.js';
import { Address, User } from '../models/index.js';
import { sendPasswordResetEmail } from '../services/email.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import {
  clearAuthCookies,
  generateCsrfToken,
  hashOpaqueToken,
  setAuthCookies,
  setCsrfCookie,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../utils/authTokens.js';

const BCRYPT_ROUNDS = 12;

export function getCsrfToken(req: Request, res: Response): void {
  const existing = req.cookies?.mcw_csrf as string | undefined;
  const token = existing || generateCsrfToken();
  setCsrfCookie(res, token);
  sendSuccess(res, { csrfToken: token }, 'CSRF token ready');
}

/**
 * Non-erroring session probe for SPA bootstrap (returns user: null for guests
 * so browsers do not log 401 network errors on public pages).
 */
export async function getSession(req: Request, res: Response): Promise<void> {
  const existingCsrf = req.cookies?.mcw_csrf as string | undefined;
  const csrfToken = existingCsrf || generateCsrfToken();
  setCsrfCookie(res, csrfToken);

  const token = req.cookies?.mcw_access as string | undefined;
  if (!token) {
    sendSuccess(res, { user: null }, 'Guest session');
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub)
      .select('name email phone role isActive tokenVersion createdAt')
      .lean();

    if (!user || !user.isActive || user.tokenVersion !== payload.tokenVersion) {
      sendSuccess(res, { user: null }, 'Guest session');
      return;
    }

    sendSuccess(
      res,
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt,
        },
      },
      'Authenticated session',
    );
  } catch {
    sendSuccess(res, { user: null }, 'Guest session');
  }
}

export async function register(req: Request, res: Response): Promise<void> {
  const { name, email, phone, password } = req.body as {
    name: string;
    email: string;
    phone: string;
    password: string;
  };
  const normalizedEmail = email.toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail }).select('_id').lean();
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  // Role is always forced to 'customer' on public registration
  let user;
  try {
    user = await User.create({
      name,
      email: normalizedEmail,
      phone,
      passwordHash,
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    });
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      throw new ApiError(409, 'An account with this email already exists');
    }
    throw error;
  }

  const accessToken = signAccessToken({
    id: user._id.toString(),
    role: user.role,
    tokenVersion: user.tokenVersion,
  });
  const refreshToken = signRefreshToken(
    { id: user._id.toString(), tokenVersion: user.tokenVersion },
    false,
  );
  user.refreshTokenHash = hashOpaqueToken(refreshToken);
  await user.save();

  const csrfToken = generateCsrfToken();
  setAuthCookies(res, accessToken, refreshToken, csrfToken, false);

  sendSuccess(
    res,
    {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    },
    'Account registered successfully',
    201,
  );
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password, rememberMe } = req.body as {
    email: string;
    password: string;
    rememberMe?: boolean;
  };
  const normalizedEmail = email.toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account is deactivated. Please contact support.');
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const accessToken = signAccessToken({
    id: user._id.toString(),
    role: user.role,
    tokenVersion: user.tokenVersion,
  });
  const refreshToken = signRefreshToken(
    { id: user._id.toString(), tokenVersion: user.tokenVersion },
    Boolean(rememberMe),
  );
  user.refreshTokenHash = hashOpaqueToken(refreshToken);
  await user.save();

  const csrfToken = generateCsrfToken();
  setAuthCookies(res, accessToken, refreshToken, csrfToken, Boolean(rememberMe));

  sendSuccess(
    res,
    {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    },
    'Logged in successfully',
  );
}

export async function refreshSession(req: Request, res: Response): Promise<void> {
  const rawRefresh = req.cookies?.mcw_refresh as string | undefined;
  if (!rawRefresh) {
    throw new ApiError(401, 'Refresh token missing');
  }

  let payload: ReturnType<typeof verifyRefreshToken>;
  try {
    payload = verifyRefreshToken(rawRefresh);
  } catch {
    clearAuthCookies(res);
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(payload.sub).select('+refreshTokenHash');
  if (
    !user ||
    !user.isActive ||
    user.tokenVersion !== payload.tokenVersion ||
    !user.refreshTokenHash ||
    user.refreshTokenHash !== hashOpaqueToken(rawRefresh)
  ) {
    clearAuthCookies(res);
    throw new ApiError(401, 'Refresh session is no longer valid');
  }

  const nextAccess = signAccessToken({
    id: user._id.toString(),
    role: user.role,
    tokenVersion: user.tokenVersion,
  });
  const nextRefresh = signRefreshToken(
    { id: user._id.toString(), tokenVersion: user.tokenVersion },
    payload.rememberMe,
  );
  user.refreshTokenHash = hashOpaqueToken(nextRefresh);
  await user.save();

  const csrfToken = (req.cookies?.mcw_csrf as string | undefined) || generateCsrfToken();
  setAuthCookies(res, nextAccess, nextRefresh, csrfToken, payload.rememberMe);

  sendSuccess(res, { refreshed: true }, 'Session refreshed');
}

export async function logout(req: Request, res: Response): Promise<void> {
  const rawRefresh = req.cookies?.mcw_refresh as string | undefined;
  if (req.user?.id) {
    await User.findByIdAndUpdate(req.user.id, {
      $set: { refreshTokenHash: null },
      $inc: { tokenVersion: 1 },
    });
  } else if (rawRefresh) {
    try {
      const payload = verifyRefreshToken(rawRefresh);
      await User.findByIdAndUpdate(payload.sub, {
        $set: { refreshTokenHash: null },
        $inc: { tokenVersion: 1 },
      });
    } catch {
      // ignore invalid refresh token on logout
    }
  }

  clearAuthCookies(res);
  sendSuccess(res, { loggedOut: true }, 'Logged out successfully');
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };
  const normalizedEmail = email.toLowerCase();

  const user = await User.findOne({ email: normalizedEmail, isActive: true });
  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetTokenHash = hashOpaqueToken(rawToken);
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const resetUrl = `${env.CLIENT_PUBLIC_URL}/reset-password/${rawToken}`;
    await sendPasswordResetEmail(user.email, resetUrl);
  }

  // Always return identical message regardless of whether the email exists
  sendSuccess(
    res,
    { accepted: true },
    'If an active account exists for that email, password reset instructions have been sent.',
  );
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const rawToken = String(req.params.token ?? '');
  const { password } = req.body as { password: string };

  if (!rawToken) {
    throw new ApiError(400, 'Reset token is required');
  }

  const tokenHash = hashOpaqueToken(rawToken);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetTokenHash +passwordResetExpires');

  if (!user || !user.isActive) {
    throw new ApiError(400, 'Password reset token is invalid or has expired');
  }

  user.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  user.passwordResetTokenHash = null;
  user.passwordResetExpires = null;
  user.refreshTokenHash = null;
  user.tokenVersion += 1;
  await user.save();

  clearAuthCookies(res);
  sendSuccess(res, { reset: true }, 'Password has been reset. You may now sign in.');
}

export async function getMe(req: Request, res: Response): Promise<void> {
  const user = await User.findById(req.user!.id)
    .select('name email phone role isActive createdAt')
    .lean();
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  sendSuccess(
    res,
    {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
    'Authenticated profile fetched',
  );
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const { name, phone } = req.body as { name: string; phone: string };
  const user = await User.findByIdAndUpdate(
    req.user!.id,
    { name, phone },
    { new: true, runValidators: true },
  )
    .select('name email phone role')
    .lean();

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  sendSuccess(
    res,
    {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
    'Profile updated',
  );
}

export async function changePassword(req: Request, res: Response): Promise<void> {
  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  const user = await User.findById(req.user!.id).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  user.refreshTokenHash = null;
  user.tokenVersion += 1;
  await user.save();

  const accessToken = signAccessToken({
    id: user._id.toString(),
    role: user.role,
    tokenVersion: user.tokenVersion,
  });
  const refreshToken = signRefreshToken(
    { id: user._id.toString(), tokenVersion: user.tokenVersion },
    false,
  );
  user.refreshTokenHash = hashOpaqueToken(refreshToken);
  await user.save();

  const csrfToken = generateCsrfToken();
  setAuthCookies(res, accessToken, refreshToken, csrfToken, false);

  sendSuccess(res, { changed: true }, 'Password changed successfully');
}

export async function listAddresses(req: Request, res: Response): Promise<void> {
  const addresses = await Address.find({ user: req.user!.id })
    .sort({ isDefault: -1, createdAt: -1 })
    .lean();
  sendSuccess(res, addresses, 'Addresses fetched');
}

export async function createAddress(req: Request, res: Response): Promise<void> {
  const body = req.body as {
    label: string;
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    postalCode: string;
    isDefault?: boolean;
  };

  if (body.isDefault) {
    await Address.updateMany({ user: req.user!.id }, { isDefault: false });
  }

  const address = await Address.create({ ...body, user: req.user!.id });
  sendSuccess(res, address, 'Address saved', 201);
}

export async function deleteAddress(req: Request, res: Response): Promise<void> {
  const deleted = await Address.findOneAndDelete({
    _id: req.params.id,
    user: req.user!.id,
  });
  if (!deleted) {
    throw new ApiError(404, 'Address not found');
  }
  sendSuccess(res, { deleted: true }, 'Address removed');
}
