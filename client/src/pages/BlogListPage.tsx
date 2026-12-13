import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Breadcrumbs,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Input,
  PageLayout,
  Pagination,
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

  const articles = articlesQuery.data?.items ?? [];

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
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Journal' }]} />

        <div className="mb-8 flex flex-col gap-6 border-b border-charcoal/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
              Automotive guides and collector stories
            </h1>
            <p className="mt-2 max-w-[58ch] text-base text-mutedInk">
              Original reporting on die-cast collecting, scale craftsmanship, and full-size
              automotive lineage.
            </p>
          </div>
          <div className="w-full sm:w-72">
            <Input
              label="Search articles"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="e.g. 1:18, BMW, GT-R..."
            />
          </div>
        </div>

        <AdSlotWrapper slotKey="blog_below_heading" />

        <div className="grid gap-10 lg:grid-cols-12">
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
            ) : !articles.length ? (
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
                  {articles.map((article, index) => (
                    <article
                      key={article._id}
                      className={
                        index === 0 && page === 1
                          ? 'group flex flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-surfaceWhite md:col-span-2 md:grid md:grid-cols-12'
                          : 'group flex flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-surfaceWhite'
                      }
                    >
                      <Link
                        to={`/blog/${article.slug}`}
                        className={
                          index === 0 && page === 1
                            ? 'aspect-[16/10] overflow-hidden bg-lightGrey md:col-span-7 md:aspect-auto'
                            : 'aspect-[16/10] overflow-hidden bg-lightGrey'
                        }
                      >
                        <img
                          src={article.featuredImage || '/images/placeholders/editorial-studio.svg'}
                          alt={article.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        />
                      </Link>
                      <div
                        className={
                          index === 0 && page === 1
                            ? 'flex flex-1 flex-col p-6 md:col-span-5'
                            : 'flex flex-1 flex-col p-6'
                        }
                      >
                        <p className="text-sm font-medium text-neonPinkText tabular-nums">
                          {article.category?.name ?? 'Journal'}
                          {article.publishedAt && (
                            <span className="font-normal text-mutedInk">
                              {' '}
                              · {new Date(article.publishedAt).toLocaleDateString()}
                            </span>
                          )}
                        </p>
                        <Link
                          to={`/blog/${article.slug}`}
                          className="mt-2 font-display text-xl font-bold leading-snug text-charcoal transition-colors hover:text-neonPinkText"
                        >
                          {article.title}
                        </Link>
                        <p className="mt-2.5 text-base leading-relaxed text-mutedInk">
                          {article.excerpt}
                        </p>
                        <Link
                          to={`/blog/${article.slug}`}
                          className="mt-auto pt-5 text-sm font-semibold text-charcoal hover:text-neonPinkText"
                        >
                          Read full article →
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
                <Pagination
                  page={articlesQuery.data?.meta?.page ?? page}
                  totalPages={articlesQuery.data?.meta?.totalPages ?? 1}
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
