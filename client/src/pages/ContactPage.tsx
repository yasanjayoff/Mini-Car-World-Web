import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Breadcrumbs,
  Button,
  Card,
  Input,
  PageLayout,
  SectionHeading,
  Textarea,
} from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { useToast } from '@/hooks/useToast';
import { fetchPublicSettings, submitContactMessage } from '@/services/publicApi';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().email('Please enter a valid email'),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const { showToast } = useToast();
  const settingsQuery = useQuery({ queryKey: ['public-settings'], queryFn: fetchPublicSettings });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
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

        <SectionHeading
          eyebrow="Get in Touch"
          title="Contact Mini Car World"
          subtitle="Questions about scale availability, islandwide delivery, or vehicle data citations? Send us a note."
        />

        <div className="grid gap-8 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Card>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-neonPinkText" />
                  <div>
                    <p className="font-semibold text-charcoal">Location</p>
                    <p className="text-charcoal/70">
                      {settingsQuery.data?.storeAddress ?? 'Colombo, Sri Lanka'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 text-neonPinkText" />
                  <div>
                    <p className="font-semibold text-charcoal">Email</p>
                    <p className="text-charcoal/70">
                      {settingsQuery.data?.contactEmail ?? 'hello@minicarworld.lk'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 text-neonPinkText" />
                  <div>
                    <p className="font-semibold text-charcoal">Phone</p>
                    <p className="text-charcoal/70">
                      {settingsQuery.data?.contactPhone ?? '+94 11 234 5678'}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <Card className="md:col-span-7">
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
              />
              <Input
                label="Email Address"
                type="email"
                required
                {...register('email')}
                error={errors.email?.message}
              />
              <Input
                label="Subject"
                required
                {...register('subject')}
                error={errors.subject?.message}
              />
              <Textarea
                label="Message"
                required
                {...register('message')}
                error={errors.message?.message}
              />
              <Button type="submit" variant="primary" isLoading={mutation.isPending}>
                Send Message
              </Button>
            </form>
          </Card>
        </div>

        <AdSlotWrapper slotKey="static_page_banner" />
      </PageLayout>
    </>
  );
}
