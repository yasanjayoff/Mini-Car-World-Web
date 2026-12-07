import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/mini-car-world'),
  USE_IN_MEMORY_DB: z
    .enum(['true', 'false'])
    .optional()
    .transform((val) => val === 'true'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  JWT_ACCESS_SECRET: z.string().min(16).default('dev-access-secret-placeholder-12345'),
  JWT_REFRESH_SECRET: z.string().min(16).default('dev-refresh-secret-placeholder-12345'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  ADMIN_NAME: z.string().default('Site Administrator'),
  ADMIN_EMAIL: z.string().email().default('admin@minicarworld.lk'),
  ADMIN_PASSWORD: z.string().min(8).default('ChangeMe!2026Strong'),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().default('no-reply@minicarworld.lk'),
  PAYHERE_MODE: z.enum(['sandbox', 'live']).default('sandbox'),
  PAYHERE_MERCHANT_ID: z.string().optional().default(''),
  PAYHERE_MERCHANT_SECRET: z.string().optional().default(''),
  SERVER_PUBLIC_URL: z.string().default('http://localhost:5000'),
  CLIENT_PUBLIC_URL: z.string().default('http://localhost:5173'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  allowedOrigins: parsed.data.CLIENT_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
