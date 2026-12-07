import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Button, Card, Checkbox, Input, PageLayout, SectionHeading } from '@/components';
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
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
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
      <PageLayout narrow className="py-12">
        <div className="mx-auto max-w-md">
          <SectionHeading
            eyebrow="Customer Account"
            title="Sign In to Mini Car World"
            subtitle="Access your orders, wishlist, and checkout."
          />
          <Card>
            <form
              onSubmit={handleSubmit((vals) => mutation.mutate(vals))}
              className="space-y-4"
              noValidate
            >
              <Input
                label="Email Address"
                type="email"
                required
                autoComplete="email"
                {...register('email')}
                error={errors.email?.message}
              />
              <Input
                label="Password"
                type="password"
                required
                autoComplete="current-password"
                {...register('password')}
                error={errors.password?.message}
              />

              <div className="flex items-center justify-between">
                <Checkbox label="Remember me" {...register('rememberMe')} />
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-neonPinkText hover:underline"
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
              >
                Sign In
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-charcoal/70">
              New to Mini Car World?{' '}
              <Link
                to={`/register${redirectPath !== '/' ? `?redirect=${encodeURIComponent(redirectPath)}` : ''}`}
                className="font-semibold text-neonPinkText hover:underline"
              >
                Create an account
              </Link>
            </p>
          </Card>
        </div>
      </PageLayout>
    </>
  );
}
