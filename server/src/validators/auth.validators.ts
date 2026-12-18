import { z } from 'zod';
import {
  isSupportedCountry,
  parsePhoneNumberFromString,
} from 'libphonenumber-js';

export const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(100)
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const fullName = z
  .string()
  .trim()
  .min(2, 'Full name must be at least 2 characters')
  .max(100, 'Full name must be at most 100 characters')
  .regex(
    /^\p{L}[\p{L}\p{M}]*(?:[ '-]\p{L}[\p{L}\p{M}]*)*$/u,
    'Use letters, spaces, hyphens, or apostrophes only',
  );

export const internationalPhone = z
  .string()
  .trim()
  .transform((phone, ctx) => {
    const parsedPhone = parsePhoneNumberFromString(phone);
    if (!parsedPhone?.isValid()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid international phone number',
      });
      return z.NEVER;
    }
    return parsedPhone.number;
  });

const gmailAddress = z
  .string()
  .trim()
  .email('Please provide a valid email address')
  .refine((email) => email.toLowerCase().endsWith('@gmail.com'), 'Use a Gmail address')
  .transform((email) => email.toLowerCase());

export const registerSchema = z
  .object({
    name: fullName,
    email: gmailAddress,
    country: z.string().default('LK'),
    phone: z.string().trim().min(1, 'Phone number is required'),
    password: strongPassword,
    confirmPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }

    if (!isSupportedCountry(data.country)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Select a valid country',
        path: ['country'],
      });
      return;
    }

    const phoneNumber = parsePhoneNumberFromString(data.phone, data.country);
    if (!phoneNumber?.isValid()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid phone number for the selected country',
        path: ['phone'],
      });
    }
  })
  .transform((data, ctx) => {
    if (!isSupportedCountry(data.country)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Select a valid country',
        path: ['country'],
      });
      return z.NEVER;
    }
    const phoneNumber = parsePhoneNumberFromString(data.phone, data.country);
    if (!phoneNumber?.isValid()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid phone number for the selected country',
        path: ['phone'],
      });
      return z.NEVER;
    }
    return { ...data, phone: phoneNumber.number };
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
});

export const resetPasswordSchema = z
  .object({
    password: strongPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const updateProfileSchema = z.object({
  name: fullName,
  phone: internationalPhone,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: strongPassword,
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'New passwords do not match',
    path: ['confirmNewPassword'],
  });

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  fullName: z.string().trim().min(2).max(100),
  phone: internationalPhone,
  line1: z.string().trim().min(4).max(200),
  line2: z.string().trim().max(200).optional().default(''),
  city: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(3).max(20),
  isDefault: z.boolean().optional().default(false),
});
