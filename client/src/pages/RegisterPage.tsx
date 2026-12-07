import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Button, Card, Input, PageLayout, SectionHeading } from '@/components';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import type { ApiEnvelope } from '@/services/api';
import { registerApi } from '@/services/authApi';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name is required'),
    email: z.string().trim().email('Valid email is required'),
    phone: z.string().trim().min(7, 'Phone number is required'),
    password: z
      .string()
      .min(8, 'Minimum 8 characters')
      .regex(/[A-Z]/, 'Include an uppercase letter')
      .regex(/[a-z]/, 'Include a lowercase letter')
      .regex(/[0-9]/, 'Include a number')
      .regex(/[^A-Za-z0-9]/, 'Include a special character'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { setUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') ?? '/';
  const redirectPath = rawRedirect.startsWith('/') ? rawRedirect : '/';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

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
      <PageLayout narrow className="py-12">
        <div className="mx-auto max-w-md">
          <SectionHeading
            eyebrow="Join Mini Car World"
            title="Create Your Account"
            subtitle="Save your wishlist, track orders, and check out faster."
          />
          <Card>
            <form
              onSubmit={handleSubmit((vals) => mutation.mutate(vals))}
              className="space-y-4"
              noValidate
            >
              <Input
                label="Full Name"
                required
                autoComplete="name"
                {...register('name')}
                error={errors.name?.message}
              />
              <Input
                label="Email Address"
                type="email"
                required
                autoComplete="email"
                {...register('email')}
                error={errors.email?.message}
              />
              <Input
                label="Phone Number"
                type="tel"
                required
                autoComplete="tel"
                placeholder="+94 77 123 4567"
                {...register('phone')}
                error={errors.phone?.message}
              />
              <Input
                label="Password"
                type="password"
                required
                autoComplete="new-password"
                hint="Min 8 chars with uppercase, lowercase, number, and symbol."
                {...register('password')}
                error={errors.password?.message}
              />
              <Input
                label="Confirm Password"
                type="password"
                required
                autoComplete="new-password"
                {...register('confirmPassword')}
                error={errors.confirmPassword?.message}
              />
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={mutation.isPending}
              >
                Create Account
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-charcoal/70">
              Already have an account?{' '}
              <Link
                to={`/login${redirectPath !== '/' ? `?redirect=${encodeURIComponent(redirectPath)}` : ''}`}
                className="font-semibold text-neonPinkText hover:underline"
              >
                Sign in
              </Link>
            </p>
          </Card>
        </div>
      </PageLayout>
    </>
  );
}
