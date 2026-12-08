import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getDbHealth } from './config/db.js';
import { env } from './config/env.js';
import { csrfProtection, requireAdmin, requireAuth } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { mongoSanitizeMiddleware } from './middleware/sanitize.js';
import { accountRouter } from './routes/account.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { commerceRouter } from './routes/commerce.routes.js';
import { publicRouter } from './routes/public.routes.js';
import { sendSuccess } from './utils/ApiResponse.js';

export function createApp(): express.Express {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());
  app.use(mongoSanitizeMiddleware);
  app.use(csrfProtection);

  app.get('/api/health', (_req, res) => {
    sendSuccess(
      res,
      {
        service: 'mini-car-world-api',
        environment: env.NODE_ENV,
        db: getDbHealth(),
        timestamp: new Date().toISOString(),
      },
      'API is healthy',
    );
  });

  app.use('/api/auth', authRouter);
  app.use('/api/account', accountRouter);
  app.use('/api', commerceRouter);
  app.get('/api/admin/ping', requireAuth, requireAdmin, (_req, res) => {
    sendSuccess(res, { ok: true }, 'Admin access verified');
  });
  app.use('/api', publicRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
