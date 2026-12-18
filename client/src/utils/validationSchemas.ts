import { isValidPhoneNumber } from 'libphonenumber-js';
import { z } from 'zod';

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, 'Full name must be at least 2 characters')
  .max(100, 'Full name must be at most 100 characters')
  .regex(
    /^\p{L}[\p{L}\p{M}]*(?:[ '-]\p{L}[\p{L}\p{M}]*)*$/u,
    'Use letters, spaces, hyphens, or apostrophes only',
  );

export const internationalPhoneSchema = z
  .string()
  .trim()
  .refine((phone) => isValidPhoneNumber(phone), 'Enter a valid international phone number');

export const strongPasswordSchema = z
  .string()
  .min(8, 'Minimum 8 characters')
  .max(100, 'Maximum 100 characters')
  .regex(/[A-Z]/, 'Include an uppercase letter')
  .regex(/[a-z]/, 'Include a lowercase letter')
  .regex(/[0-9]/, 'Include a number')
  .regex(/[^A-Za-z0-9]/, 'Include a special character');
