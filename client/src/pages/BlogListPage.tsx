import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Badge,
  Breadcrumbs,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Input,
  PageLayout,
  Pagination,
  SectionHeading,
} from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { useDebounce } from '@/hooks/useDebounce';
import { fetchArticles } from '@/services/publicApi';

export function BlogListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [qInput, setQInput] = useState(searchParams.get('q') ?? '');
  const debouncedQ = useDebounce(qInput, 350);

  const tag = searchParams.get('tag') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const articlesQuery = useQuery({
    queryKey: ['articles', { q: debouncedQ, tag, page }],
    queryFn: () =>
      fetchArticles({
        q: debouncedQ || undefined,
        tag: tag || undefined,
        page,
        limit: 9,
      }),
  });

  const updatePage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
  };

  return (
    <>
      <Helmet>
        <title>Blog &amp; Automotive News | Mini Car World</title>
        <meta
          name="description"
          content="Collector guides, die-cast scale comparisons, and automotive history articles from Mini Car World."
        />
      </Helmet>

      <PageLayout>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Blog / News' }]} />

        <SectionHeading
          eyebrow="Editorial Journal"
          title="Automotive Guides &amp; Collector Stories"
          subtitle="Original articles on die-cast collecting, scale craftsmanship, and full-size automotive history."
        />

        <AdSlotWrapper slotKey="blog_below_heading" />

        <div className="mb-8 max-w-md">
          <Input
            label="Search articles"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="e.g. 1:18, BMW, GT-R..."
          />
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-9">
            {articlesQuery.isLoading ? (
              <div className="grid gap-6 md:grid-cols-2">
                {[1, 2, 3, 4].map((n) => (
                  <CardSkeleton key={n} />
                ))}
              </div>
            ) : articlesQuery.isError ? (
              <ErrorState
                message="Could not load articles."
                onRetry={() => void articlesQuery.refetch()}
              />
            ) : !articlesQuery.data?.items.length ? (
              <EmptyState
                title="No articles found"
                description="Try another keyword or clear your search filter."
                actionLabel="Reset Search"
                onAction={() => {
                  setQInput('');
                  setSearchParams({});
                }}
              />
            ) : (
              <>
                <div className="grid gap-6 md:grid-cols-2">
                  {articlesQuery.data.items.map((article) => (
                    <Card
                      key={article._id}
                      hoverable
                      padding="none"
                      className="flex flex-col overflow-hidden"
                    >
                      <Link to={`/blog/${article.slug}`} className="aspect-[16/10] bg-lightGrey">
                        <img
                          src={article.featuredImage || '/images/placeholders/editorial-studio.svg'}
                          alt={article.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="pink">{article.category?.name ?? 'Journal'}</Badge>
                          {article.publishedAt && (
                            <span className="text-xs text-charcoal/55">
                              {new Date(article.publishedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <Link
                          to={`/blog/${article.slug}`}
                          className="mt-2 font-display text-lg font-bold text-charcoal hover:text-neonPinkText"
                        >
                          {article.title}
                        </Link>
                        <p className="mt-2 text-sm text-charcoal/70">{article.excerpt}</p>
                        <Link
                          to={`/blog/${article.slug}`}
                          className="mt-auto pt-4 text-xs font-semibold text-neonPinkText hover:underline"
                        >
                          Read full article →
                        </Link>
                      </div>
                    </Card>
                  ))}
                </div>
                <Pagination
                  page={articlesQuery.data.meta?.page ?? page}
                  totalPages={articlesQuery.data.meta?.totalPages ?? 1}
                  onPageChange={updatePage}
                />
              </>
            )}
          </div>

          <aside className="lg:col-span-3">
            <AdSlotWrapper slotKey="blog_sidebar" variant="sidebar" fallbackMinHeight={250} />
          </aside>
        </div>
      </PageLayout>
    </>
  );
}
