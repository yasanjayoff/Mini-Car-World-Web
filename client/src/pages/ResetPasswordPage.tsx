import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isSubmitted, isValid, touchedFields },
  } = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
  });
  const currentPassword = watch('password');

  useEffect(() => {
    if (touchedFields.confirmPassword) {
      void trigger('confirmPassword');
    }
  }, [currentPassword, touchedFields.confirmPassword, trigger]);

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
              <div className="relative">
                <Input
                  label="New Password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  hint="At least 8 characters, including uppercase, lowercase, a number, and a special character."
                  className="pr-12"
                  {...register('password')}
                  error={errors.password?.message}
                  success={Boolean(touchedFields.password && !errors.password)}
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
                  label="Confirm New Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  className="pr-12"
                  {...register('confirmPassword')}
                  error={errors.confirmPassword?.message}
                  success={Boolean(touchedFields.confirmPassword && !errors.confirmPassword)}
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
                disabled={mutation.isPending || (isSubmitted && !isValid)}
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
