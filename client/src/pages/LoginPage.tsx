import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Button, Checkbox, Input, PageLayout } from '@/components';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import type { ApiEnvelope } from '@/services/api';
import { loginApi } from '@/services/authApi';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { setUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') ?? '/';
  const redirectPath = rawRedirect.startsWith('/') ? rawRedirect : '/';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitted, isValid, touchedFields },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: { rememberMe: false },
  });

  const mutation = useMutation({
    mutationFn: loginApi,
    onSuccess: (user) => {
      setUser(user);
      showToast({ variant: 'success', title: `Welcome back, ${user.name}` });
      navigate(user.role === 'admin' && redirectPath === '/' ? '/admin' : redirectPath, {
        replace: true,
      });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      showToast({
        variant: 'error',
        title: 'Sign in failed',
        description: err.response?.data?.message || 'Invalid email or password',
      });
    },
  });

  return (
    <>
      <Helmet>
        <title>Sign In | Mini Car World</title>
      </Helmet>
      <PageLayout narrow className="py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-charcoal/10 bg-surfaceWhite p-8">
          <h1 className="font-display text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
            Sign in to Mini Car World
          </h1>
          <p className="mt-2 text-base text-mutedInk">
            Access your orders, wishlist, and saved delivery addresses.
          </p>

          <form
            onSubmit={handleSubmit((vals) => mutation.mutate(vals))}
            className="mt-6 space-y-4"
            noValidate
          >
            <Input
              label="Email Address"
              type="email"
              required
              autoComplete="email"
              {...register('email')}
              error={errors.email?.message}
              success={Boolean(touchedFields.email && !errors.email)}
            />
            <Input
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              {...register('password')}
              error={errors.password?.message}
              success={Boolean(touchedFields.password && !errors.password)}
            />

            <div className="flex items-center justify-between">
              <Checkbox label="Remember me" {...register('rememberMe')} />
              <Link
                to="/forgot-password"
                className="text-sm font-medium text-neonPinkText hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={mutation.isPending}
              disabled={mutation.isPending || (isSubmitted && !isValid)}
            >
              Sign In
            </Button>
          </form>

          <p className="mt-6 border-t border-charcoal/10 pt-5 text-center text-sm text-mutedInk">
            New to Mini Car World?{' '}
            <Link
              to={`/register${redirectPath !== '/' ? `?redirect=${encodeURIComponent(redirectPath)}` : ''}`}
              className="font-semibold text-neonPinkText hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </PageLayout>
    </>
  );
}
