import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Breadcrumbs, Card, ErrorState, PageLayout, SectionHeading, Skeleton } from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { fetchFaqs } from '@/services/publicApi';

export function FaqPage() {
  const query = useQuery({ queryKey: ['faqs'], queryFn: fetchFaqs });

  return (
    <>
      <Helmet>
        <title>Frequently Asked Questions | Mini Car World</title>
        <meta
          name="description"
          content="Answers on LKR pricing, shipping, payments, and real-car data sourcing."
        />
      </Helmet>

      <PageLayout narrow>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'FAQ' }]} />
        <SectionHeading
          eyebrow="Help Center"
          title="Frequently Asked Questions"
          subtitle="Everything you need to know about ordering miniature collectibles and reading our vehicle data."
        />

        {query.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-24 w-full" />
            ))}
          </div>
        ) : query.isError ? (
          <ErrorState message="Could not load FAQs." onRetry={() => void query.refetch()} />
        ) : (
          <div className="space-y-4">
            {query.data?.map((faq) => (
              <Card key={faq._id}>
                <p className="text-xs font-bold uppercase tracking-wider text-neonPinkText">
                  {faq.category}
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-charcoal">
                  {faq.question}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/80">{faq.answer}</p>
              </Card>
            ))}
          </div>
        )}

        <AdSlotWrapper slotKey="static_page_banner" />
      </PageLayout>
    </>
  );
}
