import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  forgotPassword,
  getCsrfToken,
  getMe,
  getSession,
  login,
  logout,
  refreshSession,
  register,
  resetPassword,
} from '../controllers/auth.controller.js';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/auth.validators.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.NODE_ENV === 'test' ? 100 : 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    message: 'Too many authentication attempts. Please try again later.',
    errors: [],
  },
});

authRouter.get('/csrf', getCsrfToken);
authRouter.get('/session', asyncHandler(getSession));
authRouter.post('/register', authLimiter, validateRequest(registerSchema), asyncHandler(register));
authRouter.post('/login', authLimiter, validateRequest(loginSchema), asyncHandler(login));
authRouter.post('/refresh', asyncHandler(refreshSession));
authRouter.post('/logout', asyncHandler(logout));
authRouter.post(
  '/forgot-password',
  authLimiter,
  validateRequest(forgotPasswordSchema),
  asyncHandler(forgotPassword),
);
authRouter.post(
  '/reset-password/:token',
  authLimiter,
  validateRequest(resetPasswordSchema),
  asyncHandler(resetPassword),
);
authRouter.get('/me', requireAuth, asyncHandler(getMe));
