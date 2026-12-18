import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Button, Card, Input, PageLayout, SectionHeading } from '@/components';
import { useToast } from '@/hooks/useToast';
import { forgotPasswordApi } from '@/services/authApi';

const forgotSchema = z.object({
  email: z.string().trim().email('Please enter a valid email'),
});

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitted, isValid, touchedFields },
  } = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
  });

  const mutation = useMutation({
    mutationFn: (vals: { email: string }) => forgotPasswordApi(vals.email),
    onSuccess: (msg) => {
      setSubmittedMsg(msg);
      showToast({ variant: 'info', title: 'Reset Requested', description: msg });
    },
    onError: () => {
      showToast({ variant: 'error', title: 'Request failed', description: 'Please try again.' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Forgot Password | Mini Car World</title>
      </Helmet>
      <PageLayout narrow className="py-12">
        <div className="mx-auto max-w-md">
          <SectionHeading
            eyebrow="Account Recovery"
            title="Reset Your Password"
            subtitle="Enter your account email and we will send a single-use reset link if an active account exists."
          />
          <Card>
            {submittedMsg ? (
              <div className="space-y-4 text-sm">
                <p className="text-charcoal/80">{submittedMsg}</p>
                <Link to="/login" className="font-semibold text-neonPinkText hover:underline">
                  Return to Sign In →
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit((vals) => mutation.mutate(vals))}
                className="space-y-4"
                noValidate
              >
                <Input
                  label="Email Address"
                  type="email"
                  required
                  {...register('email')}
                  error={errors.email?.message}
                  success={Boolean(touchedFields.email && !errors.email)}
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={mutation.isPending}
                  disabled={mutation.isPending || (isSubmitted && !isValid)}
                >
                  Send Reset Link
                </Button>
              </form>
            )}
          </Card>
        </div>
      </PageLayout>
    </>
  );
}
