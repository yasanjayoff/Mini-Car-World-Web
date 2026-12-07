import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { Button, Card, Input, PageLayout, SectionHeading } from '@/components';
import { useToast } from '@/hooks/useToast';
import type { ApiEnvelope } from '@/services/api';
import { resetPasswordApi } from '@/services/authApi';

const resetSchema = z
  .object({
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

export function ResetPasswordPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
  });

  const mutation = useMutation({
    mutationFn: (vals: z.infer<typeof resetSchema>) => resetPasswordApi(token, vals),
    onSuccess: (msg) => {
      showToast({ variant: 'success', title: 'Password Reset', description: msg });
      navigate('/login', { replace: true });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      showToast({
        variant: 'error',
        title: 'Reset Failed',
        description: err.response?.data?.message || 'Reset link is invalid or expired.',
      });
    },
  });

  return (
    <>
      <Helmet>
        <title>Set New Password | Mini Car World</title>
      </Helmet>
      <PageLayout narrow className="py-12">
        <div className="mx-auto max-w-md">
          <SectionHeading
            eyebrow="Account Recovery"
            title="Choose a New Password"
            subtitle="Enter a strong new password for your Mini Car World account."
          />
          <Card>
            <form
              onSubmit={handleSubmit((vals) => mutation.mutate(vals))}
              className="space-y-4"
              noValidate
            >
              <Input
                label="New Password"
                type="password"
                required
                {...register('password')}
                error={errors.password?.message}
              />
              <Input
                label="Confirm New Password"
                type="password"
                required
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
                Reset Password
              </Button>
            </form>
          </Card>
        </div>
      </PageLayout>
    </>
  );
}
