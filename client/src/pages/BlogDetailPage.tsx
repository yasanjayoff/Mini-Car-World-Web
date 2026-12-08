import { useQuery } from '@tanstack/react-query';
import { Share2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import {
  buildAbsoluteAssetUrl,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
} from '@/utils/seo';
import { Link, useParams } from 'react-router-dom';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  ErrorState,
  PageLayout,
  SectionHeading,
  Skeleton,
} from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { useToast } from '@/hooks/useToast';
import { fetchArticleDetail } from '@/services/publicApi';

export function BlogDetailPage() {
  const { slug = '' } = useParams();
  const { showToast } = useToast();

  const query = useQuery({
    queryKey: ['article-detail', slug],
    queryFn: () => fetchArticleDetail(slug),
    enabled: Boolean(slug),
  });

  if (query.isLoading) {
    return (
      <PageLayout narrow>
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="mt-4 h-72 w-full" />
      </PageLayout>
    );
  }

  if (query.isError || !query.data) {
    return (
      <PageLayout narrow>
        <ErrorState
          title="Article not found"
          message="This article may have been unpublished or moved."
          onRetry={() => void query.refetch()}
        />
      </PageLayout>
    );
  }

  const { article, relatedArticles } = query.data;
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast({ variant: 'success', title: 'Link copied', description: 'Ready to share!' });
    } catch {
      showToast({ variant: 'info', title: 'Share URL', description: shareUrl });
    }
  };

  return (
    <>
      <Helmet>
        <title>{article.seoTitle || article.title} | Mini Car World</title>
        <meta name="description" content={article.seoDescription || article.excerpt} />
        <link rel="canonical" href={buildCanonicalUrl(`/blog/${article.slug}`)} />
        <meta property="og:type" content="article" />
        <meta
          property="og:title"
          content={`${article.seoTitle || article.title} | Mini Car World`}
        />
        <meta property="og:description" content={article.seoDescription || article.excerpt} />
        <meta property="og:url" content={buildCanonicalUrl(`/blog/${article.slug}`)} />
        <meta property="og:image" content={buildAbsoluteAssetUrl(article.featuredImage)} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(buildArticleJsonLd(article))}</script>
        <script type="application/ld+json">
          {JSON.stringify(
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Blog / News', path: '/blog' },
              { name: article.title, path: `/blog/${article.slug}` },
            ]),
          )}
        </script>
      </Helmet>

      <PageLayout narrow>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Blog / News', to: '/blog' },
            { label: article.title },
          ]}
        />

        <article>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="pink">{article.category?.name ?? 'Editorial'}</Badge>
            {article.publishedAt && (
              <span className="text-xs text-charcoal/60">
                Published {new Date(article.publishedAt).toLocaleDateString()} · By{' '}
                {article.authorName}
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold text-charcoal sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-charcoal/75">{article.excerpt}</p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void copyShareLink()}
              leftIcon={<Share2 className="h-4 w-4" />}
            >
              Copy Share Link
            </Button>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center rounded-lg border border-charcoal/20 px-3 text-xs font-semibold text-charcoal hover:bg-lightGrey"
            >
              Share on X
            </a>
          </div>

          <img
            src={article.featuredImage || '/images/placeholders/editorial-studio.svg'}
            alt={article.title}
            className="mt-6 aspect-[16/9] w-full rounded-2xl border border-charcoal/10 object-cover"
          />

          <AdSlotWrapper slotKey="blog_in_article" variant="in-article" />

          <div
            className="mt-8 space-y-4 text-base leading-relaxed text-charcoal/85 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-charcoal [&_li]:ml-5 [&_li]:list-disc [&_p]:leading-relaxed"
            dangerouslySetInnerHTML={{ __html: article.contentHtml }}
          />

          {article.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <Link key={tag} to={`/blog?tag=${encodeURIComponent(tag)}`}>
                  <Badge variant="neutral">#{tag}</Badge>
                </Link>
              ))}
            </div>
          )}
        </article>

        <AdSlotWrapper slotKey="blog_end" />

        {relatedArticles.length > 0 && (
          <section className="mt-12">
            <SectionHeading eyebrow="Keep Reading" title="Related Articles" />
            <div className="grid gap-4 md:grid-cols-3">
              {relatedArticles.map((rel) => (
                <Card key={rel._id} hoverable>
                  <Link
                    to={`/blog/${rel.slug}`}
                    className="font-display text-base font-bold text-charcoal hover:text-neonPinkText"
                  >
                    {rel.title}
                  </Link>
                  <p className="mt-2 text-xs text-charcoal/70">{rel.excerpt}</p>
                </Card>
              ))}
            </div>
          </section>
        )}
      </PageLayout>
    </>
  );
}
