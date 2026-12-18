import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen, CheckCircle2, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, PointerEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import encyclopediaStage from '@/assets/brand/encyclopedia-stage.jpg';
import heroShowroom from '@/assets/brand/hero.jpg';
import heroShowroomAlt from '@/assets/brand/hero-showroom-alt.jpg';
import {
  Button,
  CarCard,
  CardSkeleton,
  ErrorState,
  PageLayout,
  ProductCard,
  SectionHeading,
} from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/useToast';
import {
  fetchArticles,
  fetchFeaturedReviews,
  fetchManufacturers,
  fetchProducts,
  fetchPublicSettings,
  fetchRealCars,
  mapCarToCard,
  mapProductToCard,
  subscribeNewsletter,
} from '@/services/publicApi';
import { cn } from '@/utils/cn';
import { buildAbsoluteAssetUrl, buildCanonicalUrl } from '@/utils/seo';

type CollectionTab = 'featured' | 'bestsellers' | 'newest';

const HERO_SLIDES = [
  {
    src: heroShowroom,
    alt: 'Three 1:18 scale die-cast supercars displayed on brushed dark slate',
  },
  {
    src: heroShowroomAlt,
    alt: 'Blue and pink sports cars in a dark Mini Car World showroom',
  },
] as const;

export function HomePage() {
  const { addItem, toggleWishlist, wishlistIds } = useCart();
  const { showToast } = useToast();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [activeCollection, setActiveCollection] = useState<CollectionTab>('featured');
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const heroPointerStartX = useRef<number | null>(null);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveHeroSlide((current) => (current + 1) % HERO_SLIDES.length);
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, []);

  const handleHeroPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }
    heroPointerStartX.current = event.clientX;
  };

  const handleHeroPointerUp = (event: PointerEvent<HTMLElement>) => {
    const startX = heroPointerStartX.current;
    heroPointerStartX.current = null;
    if (startX === null) return;

    const distance = event.clientX - startX;
    if (Math.abs(distance) < 48) return;

    event.preventDefault();
    setActiveHeroSlide(
      (current) =>
        (current + (distance < 0 ? 1 : -1) + HERO_SLIDES.length) % HERO_SLIDES.length,
    );
  };

  const settingsQuery = useQuery({
    queryKey: ['public-settings'],
    queryFn: fetchPublicSettings,
  });
  const featuredQuery = useQuery({
    queryKey: ['products', { featured: 'true', limit: 4 }],
    queryFn: () => fetchProducts({ featured: 'true', limit: 4 }),
  });
  const bestsellingQuery = useQuery({
    queryKey: ['products', { sort: 'popular', limit: 4 }],
    queryFn: () => fetchProducts({ sort: 'popular', limit: 4 }),
  });
  const newestQuery = useQuery({
    queryKey: ['products', { sort: 'newest', limit: 4 }],
    queryFn: () => fetchProducts({ sort: 'newest', limit: 4 }),
  });
  const manufacturersQuery = useQuery({
    queryKey: ['manufacturers'],
    queryFn: fetchManufacturers,
  });
  const popularCarsQuery = useQuery({
    queryKey: ['real-cars', { featured: 'true', limit: 4 }],
    queryFn: () => fetchRealCars({ featured: 'true', limit: 4 }),
  });
  const articlesQuery = useQuery({
    queryKey: ['articles', { limit: 3 }],
    queryFn: () => fetchArticles({ limit: 3 }),
  });
  const reviewsQuery = useQuery({
    queryKey: ['featured-reviews'],
    queryFn: fetchFeaturedReviews,
  });

  const newsletterMutation = useMutation({
    mutationFn: subscribeNewsletter,
    onSuccess: () => {
      setNewsletterEmail('');
      showToast({
        variant: 'success',
        title: 'Subscribed!',
        description: 'You will receive Mini Car World collector drops and articles.',
      });
    },
    onError: () => {
      showToast({
        variant: 'error',
        title: 'Subscription failed',
        description: 'Please enter a valid email address.',
      });
    },
  });

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    newsletterMutation.mutate(newsletterEmail.trim());
  };

  const heroTitle =
    settingsQuery.data?.homepageContent?.heroTitle || 'Precision scale models and automotive craft';
  const heroSubtitle =
    settingsQuery.data?.homepageContent?.heroSubtitle ||
    'Collect authenticated 1:18 and 1:64 die-cast editions and verify real vehicle engineering specs.';

  const whyItems = settingsQuery.data?.homepageContent?.whyChooseUs?.length
    ? settingsQuery.data.homepageContent.whyChooseUs
    : [
        {
          title: 'Inspected scale editions',
          description:
            'Authentic 1:18, 1:24, 1:43, and 1:64 collector models checked before dispatch.',
        },
        {
          title: 'Source-verified specifications',
          description:
            'Every full-size vehicle record cites official manufacturer press material with zero guesswork.',
        },
        {
          title: 'Protected islandwide delivery',
          description:
            'Double-walled collector packaging with flexible LKR payment options across Sri Lanka.',
        },
      ];

  const activeCollectionQuery =
    activeCollection === 'featured'
      ? featuredQuery
      : activeCollection === 'bestsellers'
        ? bestsellingQuery
        : newestQuery;

  const articles = articlesQuery.data?.items ?? [];
  const leadArticle = articles[0];
  const secondaryArticles = articles.slice(1, 3);

  return (
    <>
      <Helmet>
        <title>Mini Car World | Collectible Miniature Cars &amp; Real Auto Encyclopedia</title>
        <meta
          name="description"
          content="Shop authentic die-cast miniature cars in Sri Lanka and explore source-verified real full-size automobile specifications and comparisons."
        />
        <link rel="canonical" href={buildCanonicalUrl('/')} />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Mini Car World | Collectible Miniature Cars & Real Auto Encyclopedia"
        />
        <meta
          property="og:description"
          content="Shop authentic die-cast miniature cars in Sri Lanka and explore source-verified real full-size automobile specifications and comparisons."
        />
        <meta property="og:url" content={buildCanonicalUrl('/')} />
        <meta property="og:image" content={buildAbsoluteAssetUrl(heroShowroom)} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Mini Car World',
            url: buildCanonicalUrl('/'),
          })}
        </script>
      </Helmet>

      {/* Full-bleed showroom hero extending to y = 0 behind borderless header */}
      <section
        className="mcw-home-hero relative flex min-h-[100dvh] items-end overflow-hidden text-white lg:items-center"
      >
        <div
          className="mcw-home-hero__media absolute inset-0"
          onPointerDown={handleHeroPointerDown}
          onPointerUp={handleHeroPointerUp}
          onPointerCancel={() => {
            heroPointerStartX.current = null;
          }}
        >
          <div
            className="mcw-home-hero__track"
            style={{ transform: `translateX(-${activeHeroSlide * 100}%)` }}
          >
            {HERO_SLIDES.map((slide, index) => (
              <div
                key={slide.src}
                className="mcw-home-hero__slide"
                aria-hidden={activeHeroSlide !== index}
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover object-[75%_center] sm:object-center"
                />
              </div>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/65 to-obsidian/30 lg:bg-gradient-to-r lg:from-obsidian/92 lg:via-obsidian/55 lg:to-transparent"
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-14 pt-28 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <h1 className="animate-mcw-rise font-display text-4xl font-bold leading-[0.98] tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl">
              {heroTitle}
            </h1>
            <p className="animate-mcw-rise-delay mt-5 max-w-[44ch] text-base leading-relaxed text-white/80 sm:text-lg">
              {heroSubtitle}
            </p>
            <div className="animate-mcw-rise-delay mt-8">
              <Link
                to="/shop"
                className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-neonPinkStrong px-7 text-base font-semibold text-white shadow-glowPink transition-colors duration-150 hover:bg-[#a51e62]"
              >
                Explore mini cars
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PageLayout className="pt-12 sm:pt-16">
        <AdSlotWrapper slotKey="home_below_hero" />

        {/* Consolidated Showroom Collection with segmented switcher */}
        <section className="mt-4">
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
                Collector showroom
              </h2>
              <p className="mt-2 max-w-[54ch] text-base text-mutedInk">
                Die-cast models graded for paint finish, stance, and opening-part detail.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div
                role="tablist"
                aria-label="Showroom collection views"
                className="inline-flex rounded-xl border border-charcoal/10 bg-surfaceWhite/60 p-1 backdrop-blur-sm"
              >
                {(
                  [
                    { id: 'featured', label: 'Featured' },
                    { id: 'bestsellers', label: 'Bestsellers' },
                    { id: 'newest', label: 'New arrivals' },
                  ] as const
                ).map((tab) => {
                  const selected = activeCollection === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveCollection(tab.id)}
                      className={cn(
                        'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                        selected
                          ? 'bg-surfaceWhite font-semibold text-charcoal shadow-card'
                          : 'text-mutedInk hover:text-charcoal',
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <Link
                to={
                  activeCollection === 'bestsellers'
                    ? '/shop?sort=popular'
                    : activeCollection === 'newest'
                      ? '/shop?sort=newest'
                      : '/shop'
                }
                className="text-sm font-semibold text-neonPinkText hover:underline"
              >
                View all →
              </Link>
            </div>
          </div>

          {activeCollectionQuery.isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <CardSkeleton key={n} />
              ))}
            </div>
          ) : activeCollectionQuery.isError ? (
            <ErrorState
              message="Could not load miniature cars."
              onRetry={() => void activeCollectionQuery.refetch()}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {activeCollectionQuery.data?.items.map((item) => {
                const card = mapProductToCard(item);
                return (
                  <ProductCard
                    key={card.id}
                    product={card}
                    isWishlisted={wishlistIds.includes(card.id)}
                    onAddToCart={(p) => {
                      addItem(p.id, 1);
                      showToast({
                        variant: 'success',
                        title: 'Added to Cart',
                        description: `${p.name} added to your cart.`,
                      });
                    }}
                    onToggleWishlist={(p) => toggleWishlist(p.id)}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Architectural Marque Index */}
        <section className="mt-20">
          <SectionHeading
            title="Browse by automotive marque"
            subtitle="Explore generation-specific engineering archives organized by manufacturer."
            action={
              <Link
                to="/real-cars"
                className="text-sm font-semibold text-neonPinkText hover:underline"
              >
                All marques →
              </Link>
            }
          />
          <div className="grid grid-cols-2 border-l border-t border-charcoal/12 sm:grid-cols-4 lg:grid-cols-8">
            {manufacturersQuery.data?.map((mfg) => (
              <Link
                key={mfg._id}
                to={`/real-cars/${mfg.slug}`}
                className="group flex flex-col justify-between border-b border-r border-charcoal/12 bg-surfaceWhite p-4 transition-colors duration-150 hover:bg-lightGrey"
              >
                <span className="font-display text-base font-semibold text-charcoal transition-colors group-hover:text-neonPinkText">
                  {mfg.name}
                </span>
                <span className="mt-2 text-sm text-mutedInk">{mfg.country}</span>
              </Link>
            ))}
          </div>
        </section>

        <AdSlotWrapper slotKey="home_mid_section" />
      </PageLayout>

      {/* Full-bleed glass stage for Real Cars Encyclopedia */}
      <section className="mcw-glass-stage mt-14 border-y border-charcoal/10">
        <div className="relative overflow-hidden">
          <img
            src={encyclopediaStage}
            alt="Rim-lit satin gunmetal grand tourer in dark photo studio"
            className="mcw-glass-stage-image h-full w-full object-cover object-right opacity-25 dark:opacity-40 sm:absolute sm:inset-0"
          />
          <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
                Verified real car specifications
              </h2>
              <p className="mt-3 text-base leading-relaxed text-mutedInk">
                Compare horsepower, acceleration, kerb weight, and chassis dimensions side by side
                with source citations.
              </p>
              <div className="mt-6">
                <Link
                  to="/compare"
                  className="mcw-glass-surface inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-charcoal transition-colors duration-150 hover:bg-surfaceWhite dark:text-white"
                >
                  Open car comparison
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularCarsQuery.data?.items.map((car) => (
              <CarCard key={car._id} car={mapCarToCard(car)} />
            ))}
          </div>
        </div>
      </section>

      <PageLayout className="pt-16">
        {/* Asymmetric Editorial Journal */}
        {articles.length > 0 && (
          <section>
            <SectionHeading
              title="From the automotive journal"
              subtitle="Collecting guides, scale comparisons, and model lineage stories."
              action={
                <Link to="/blog" className="text-sm font-semibold text-neonPinkText hover:underline">
                  Read all articles →
                </Link>
              }
            />

            <div className="grid gap-8 lg:grid-cols-12">
              {leadArticle && (
                <article className="mcw-glass-surface group flex flex-col overflow-hidden rounded-2xl lg:col-span-7">
                  <Link
                    to={`/blog/${leadArticle.slug}`}
                    aria-label={leadArticle.title}
                    className="mcw-glass-placeholder aspect-[16/10] overflow-hidden"
                  >
                    {leadArticle.featuredImage ? (
                      <img
                        src={leadArticle.featuredImage}
                        alt={leadArticle.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <BookOpen className="h-12 w-12 opacity-75" aria-hidden="true" strokeWidth={1.5} />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-sm font-medium text-neonPinkText">
                      {leadArticle.category?.name ?? 'Journal'}
                    </p>
                    <Link
                      to={`/blog/${leadArticle.slug}`}
                      className="mt-2 font-display text-2xl font-bold leading-snug text-charcoal transition-colors hover:text-neonPinkText"
                    >
                      {leadArticle.title}
                    </Link>
                    <p className="mt-2.5 max-w-[60ch] text-base leading-relaxed text-mutedInk">
                      {leadArticle.excerpt}
                    </p>
                    <Link
                      to={`/blog/${leadArticle.slug}`}
                      className="mt-auto pt-5 text-sm font-semibold text-charcoal hover:text-neonPinkText"
                    >
                      Read story →
                    </Link>
                  </div>
                </article>
              )}

              {secondaryArticles.length > 0 && (
                <div className="flex flex-col divide-y divide-charcoal/10 border-t border-b border-charcoal/10 lg:col-span-5">
                  {secondaryArticles.map((article) => (
                    <article
                      key={article._id}
                      className="mcw-glass-surface group flex flex-1 flex-col justify-between gap-4 rounded-2xl px-5 py-6 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-neonPinkText">
                          {article.category?.name ?? 'Journal'}
                        </p>
                        <Link
                          to={`/blog/${article.slug}`}
                          className="mt-1.5 block font-display text-lg font-bold leading-snug text-charcoal transition-colors group-hover:text-neonPinkText"
                        >
                          {article.title}
                        </Link>
                        <p className="mt-2 line-clamp-2 text-sm text-mutedInk">{article.excerpt}</p>
                      </div>
                      <Link
                        to={`/blog/${article.slug}`}
                        aria-label={article.title}
                        className="mcw-glass-placeholder aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl sm:w-36"
                      >
                        {article.featuredImage ? (
                          <img
                            src={article.featuredImage}
                            alt={article.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                          />
                        ) : (
                          <BookOpen className="h-8 w-8 opacity-75" aria-hidden="true" strokeWidth={1.5} />
                        )}
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Standards Strip (No nested cards, hairline dividers) */}
        <section className="mt-20 border-y border-charcoal/10 py-12">
          <SectionHeading title="Built for serious collectors" />
          <div className="grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-charcoal/10">
            {whyItems.map((item, idx) => (
              <div key={item.title} className={cn('md:px-8', idx === 0 && 'md:pl-0', idx === 2 && 'md:pr-0')}>
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-lightPink text-neonPinkText">
                  {idx === 0 ? (
                    <Sparkles className="h-5 w-5" />
                  ) : idx === 1 ? (
                    <ShieldCheck className="h-5 w-5" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5" />
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-charcoal">{item.title}</h3>
                <p className="mt-2 max-w-[42ch] text-base leading-relaxed text-mutedInk">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Verified Customer Reviews */}
        {settingsQuery.data?.homepageContent?.showCustomerReviews !== false && (
          <section className="mt-16">
            <SectionHeading
              title="Collector feedback"
              subtitle="Submitted exclusively by verified buyers after order delivery."
            />
            {reviewsQuery.data && reviewsQuery.data.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-3">
                {reviewsQuery.data.map((rev) => (
                  <article
                    key={rev._id}
                    className="flex flex-col rounded-2xl border border-charcoal/10 bg-surfaceWhite p-6"
                  >
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <h3 className="mt-3 font-display text-base font-bold text-charcoal">
                      {rev.title}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-mutedInk">{rev.comment}</p>
                    <p className="mt-auto pt-4 text-sm font-medium text-charcoal/70">
                      {rev.user?.name ?? 'Verified Collector'}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-charcoal/10 bg-surfaceWhite/65 px-6 py-8 text-center backdrop-blur-sm">
                <p className="text-base text-mutedInk">
                  No published reviews yet. Verified buyers can submit the first review on any
                  purchased scale model.
                </p>
              </div>
            )}
          </section>
        )}

        {/* Collector Dispatch Newsletter */}
        <section className="mcw-glass-newsletter mt-16 rounded-2xl p-8 text-charcoal sm:p-12 dark:text-white">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Get scale release alerts and spec guides
              </h2>
              <p className="mt-2.5 max-w-[52ch] text-base text-mutedInk">
                Receive restock updates on limited 1:18 and 1:64 editions alongside newly verified
                real car breakdowns.
              </p>
            </div>
            <form
              onSubmit={handleNewsletter}
              className="flex flex-col gap-3 sm:flex-row lg:col-span-5"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for newsletter"
                className="h-12 flex-1 rounded-xl border border-charcoal/15 bg-surfaceWhite/75 px-4 text-sm text-charcoal placeholder:text-mutedInk dark:border-white/15 dark:bg-obsidian/45"
              />
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={newsletterMutation.isPending}
              >
                Subscribe
              </Button>
            </form>
          </div>
        </section>

        <AdSlotWrapper slotKey="home_above_footer" />
      </PageLayout>
    </>
  );
}
