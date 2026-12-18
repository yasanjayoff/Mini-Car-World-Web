import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isSupportedCountry, isValidPhoneNumber } from 'libphonenumber-js';
import type { CountryCode } from 'libphonenumber-js';
import type { AxiosError } from 'axios';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Button, CountryPhoneField, Input, PageLayout } from '@/components';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import type { ApiEnvelope } from '@/services/api';
import { registerApi } from '@/services/authApi';

function getPhoneValidationMessage(phone: string, country: string): string | undefined {
  if (!phone) return 'Phone number is required';
  if (!isSupportedCountry(country)) return undefined;
  return isValidPhoneNumber(phone, country as CountryCode)
    ? undefined
    : 'Enter a valid phone number for the selected country';
}

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name must be at most 100 characters')
      .regex(
        /^\p{L}[\p{L}\p{M}]*(?:[ '-]\p{L}[\p{L}\p{M}]*)*$/u,
        'Use letters, spaces, hyphens, or apostrophes only',
      ),
    email: z
      .string()
      .trim()
      .email('Enter a valid email address')
      .refine((email) => email.toLowerCase().endsWith('@gmail.com'), 'Use a Gmail address')
      .transform((email) => email.toLowerCase()),
    country: z.string().regex(/^[A-Z]{2}$/, 'Select a valid country'),
    phone: z.string().min(1, 'Phone number is required').max(15),
    password: z
      .string()
      .min(8, 'Minimum 8 characters')
      .regex(/[A-Z]/, 'Include an uppercase letter')
      .regex(/[a-z]/, 'Include a lowercase letter')
      .regex(/[0-9]/, 'Include a number')
      .regex(/[^A-Za-z0-9]/, 'Include a special character'),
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
    } else if (data.phone) {
      const phoneError = getPhoneValidationMessage(data.phone, data.country);
      if (phoneError) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: phoneError,
          path: ['phone'],
        });
      }
    }
  });

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { setUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const rawRedirect = searchParams.get('redirect') ?? '/';
  const redirectPath = rawRedirect.startsWith('/') ? rawRedirect : '/';

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    trigger,
    watch,
    formState: { errors },
    formState,
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      country: 'LK',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const currentPassword = watch('password');
  const selectedCountry = watch('country');
  const currentPhone = watch('phone');
  const phoneField = register('phone');

  useEffect(() => {
    if (formState.touchedFields.confirmPassword) {
      void trigger('confirmPassword');
    }
  }, [currentPassword, formState.touchedFields.confirmPassword, trigger]);

  const mutation = useMutation({
    mutationFn: registerApi,
    onSuccess: (user) => {
      setUser(user);
      showToast({
        variant: 'success',
        title: 'Account Created',
        description: `Welcome, ${user.name}!`,
      });
      navigate(redirectPath, { replace: true });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      if (err.response?.status === 409) {
        setError('email', {
          type: 'server',
          message: 'An account with this email already exists',
        });
        return;
      }
      showToast({
        variant: 'error',
        title: 'Registration failed',
        description: err.response?.data?.message || 'Please review your details and try again.',
      });
    },
  });

  return (
    <>
      <Helmet>
        <title>Create Account | Mini Car World</title>
      </Helmet>
      <PageLayout narrow className="py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-charcoal/10 bg-surfaceWhite p-8">
          <h1 className="font-display text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
            Create your account
          </h1>
          <p className="mt-2 text-base text-mutedInk">
            Save your wishlist, track orders, and check out faster.
          </p>

          <form
            onSubmit={handleSubmit((vals) => mutation.mutate(vals))}
            className="mt-6 space-y-4"
            noValidate
          >
            <Input
              label="Full Name"
              required
              autoComplete="name"
              {...register('name')}
              error={errors.name?.message}
              success={Boolean(formState.touchedFields.name && !errors.name)}
            />
            <Input
              label="Email Address"
              type="email"
              required
              autoComplete="email"
              {...register('email')}
              error={errors.email?.message}
              success={Boolean(formState.touchedFields.email && !errors.email)}
            />
            <CountryPhoneField
              country={selectedCountry ?? 'LK'}
              phone={currentPhone ?? ''}
              countryError={formState.touchedFields.country ? errors.country?.message : undefined}
              phoneError={
                formState.touchedFields.phone
                  ? getPhoneValidationMessage(currentPhone ?? '', selectedCountry ?? '')
                  : errors.phone?.message
              }
              phoneTouched={formState.touchedFields.phone}
              onCountryChange={(country) =>
                setValue('country', country, {
                  shouldDirty: true,
                  shouldTouch: true,
                  shouldValidate: true,
                })
              }
              onPhoneChange={(phone) =>
                setValue('phone', phone, {
                  shouldDirty: true,
                  shouldTouch: true,
                  shouldValidate: true,
                })
              }
              onPhoneBlur={phoneField.onBlur}
              phoneInputRef={phoneField.ref}
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                hint="At least 8 characters, including uppercase, lowercase, a number, and a special character."
                className="pr-12"
                {...register('password')}
                error={errors.password?.message}
                success={Boolean(formState.touchedFields.password && !errors.password)}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-3 top-8 rounded-md p-1 text-charcoal/60 hover:text-charcoal"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="relative">
              <Input
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                className="pr-12"
                {...register('confirmPassword')}
                error={errors.confirmPassword?.message}
                success={Boolean(
                  formState.touchedFields.confirmPassword && !errors.confirmPassword,
                )}
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                className="absolute right-3 top-8 rounded-md p-1 text-charcoal/60 hover:text-charcoal"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={mutation.isPending}
              disabled={mutation.isPending || (formState.isSubmitted && !formState.isValid)}
            >
              Create Account
            </Button>
          </form>

          <p className="mt-6 border-t border-charcoal/10 pt-5 text-center text-sm text-mutedInk">
            Already have an account?{' '}
            <Link
              to={`/login${redirectPath !== '/' ? `?redirect=${encodeURIComponent(redirectPath)}` : ''}`}
              className="font-semibold text-neonPinkText hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </PageLayout>
    </>
  );
}
