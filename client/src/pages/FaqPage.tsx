import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Breadcrumbs, ErrorState, PageLayout, Skeleton } from '@/components';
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

        <div className="mb-8 border-b border-charcoal/10 pb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            Frequently asked questions
          </h1>
          <p className="mt-2 max-w-[58ch] text-base text-mutedInk">
            Everything you need to know about ordering miniature collectibles and reading our
            verified vehicle records.
          </p>
        </div>

        {query.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-20 w-full" />
            ))}
          </div>
        ) : query.isError ? (
          <ErrorState message="Could not load FAQs." onRetry={() => void query.refetch()} />
        ) : (
          <div className="divide-y divide-charcoal/10 border-y border-charcoal/10">
            {query.data?.map((faq) => (
              <details key={faq._id} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-neonPinkText">{faq.category}</p>
                    <h2 className="mt-1 font-display text-lg font-bold text-charcoal">
                      {faq.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-mutedInk transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-mutedInk">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        )}

        <AdSlotWrapper slotKey="static_page_banner" />
      </PageLayout>
    </>
  );
}
