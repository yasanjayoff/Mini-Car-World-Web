import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Breadcrumbs, Button, Input, PageLayout, Textarea } from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { useToast } from '@/hooks/useToast';
import { fetchPublicSettings, submitContactMessage } from '@/services/publicApi';
import { fullNameSchema } from '@/utils/validationSchemas';

const contactSchema = z.object({
  name: fullNameSchema,
  email: z.string().trim().email('Please enter a valid email'),
  subject: z
    .string()
    .trim()
    .min(3, 'Subject must be at least 3 characters')
    .max(180, 'Subject must be at most 180 characters'),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(4000, 'Message must be at most 4000 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const { showToast } = useToast();
  const settingsQuery = useQuery({ queryKey: ['public-settings'], queryFn: fetchPublicSettings });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitted, isValid, touchedFields },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
  });

  const mutation = useMutation({
    mutationFn: submitContactMessage,
    onSuccess: () => {
      reset();
      showToast({
        variant: 'success',
        title: 'Message Sent',
        description: 'We received your message and will respond shortly.',
      });
    },
    onError: () => {
      showToast({
        variant: 'error',
        title: 'Submission Failed',
        description: 'Please verify your details and try again.',
      });
    },
  });

  return (
    <>
      <Helmet>
        <title>Contact Us | Mini Car World</title>
        <meta
          name="description"
          content="Contact Mini Car World for die-cast model inquiries, order support, or real-car specification corrections."
        />
      </Helmet>

      <PageLayout narrow>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />

        <div className="mb-10 border-b border-charcoal/10 pb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            Contact Mini Car World
          </h1>
          <p className="mt-2 max-w-[58ch] text-base text-mutedInk">
            Questions about scale availability, islandwide delivery, or vehicle data citations? Send
            us a note.
          </p>
        </div>

        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-6 md:col-span-5 md:border-r md:border-charcoal/10 md:pr-8">
            <div className="flex items-start gap-3.5">
              <MapPin className="mt-0.5 h-5 w-5 text-neonPinkText" />
              <div>
                <p className="font-display text-base font-semibold text-charcoal">Location</p>
                <p className="mt-1 text-sm text-mutedInk">
                  {settingsQuery.data?.storeAddress ?? 'Colombo, Sri Lanka'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Mail className="mt-0.5 h-5 w-5 text-neonPinkText" />
              <div>
                <p className="font-display text-base font-semibold text-charcoal">Email</p>
                <p className="mt-1 text-sm text-mutedInk">
                  {settingsQuery.data?.contactEmail ?? 'hello@minicarworld.lk'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Phone className="mt-0.5 h-5 w-5 text-neonPinkText" />
              <div>
                <p className="font-display text-base font-semibold text-charcoal">Phone</p>
                <p className="mt-1 text-sm text-mutedInk tabular-nums">
                  {settingsQuery.data?.contactPhone ?? '+94 11 234 5678'}
                </p>
              </div>
            </div>
          </div>

          <div className="md:col-span-7">
            <form
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
              className="space-y-4"
              noValidate
            >
              <Input
                label="Your Name"
                required
                {...register('name')}
                error={errors.name?.message}
                success={Boolean(touchedFields.name && !errors.name)}
              />
              <Input
                label="Email Address"
                type="email"
                required
                {...register('email')}
                error={errors.email?.message}
                success={Boolean(touchedFields.email && !errors.email)}
              />
              <Input
                label="Subject"
                required
                {...register('subject')}
                error={errors.subject?.message}
                success={Boolean(touchedFields.subject && !errors.subject)}
              />
              <Textarea
                label="Message"
                required
                {...register('message')}
                error={errors.message?.message}
                success={Boolean(touchedFields.message && !errors.message)}
              />
              <Button
                type="submit"
                variant="primary"
                isLoading={mutation.isPending}
                disabled={mutation.isPending || (isSubmitted && !isValid)}
              >
                Send Message
              </Button>
            </form>
          </div>
        </div>

        <AdSlotWrapper slotKey="static_page_banner" />
      </PageLayout>
    </>
  );
}
