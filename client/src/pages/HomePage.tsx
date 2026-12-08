import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowRight, Car, CheckCircle2, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { buildAbsoluteAssetUrl, buildCanonicalUrl } from '@/utils/seo';
import { Link } from 'react-router-dom';
import heroBanner from '@/assets/brand/hero-banner.jpg';
import {
  Badge,
  Button,
  CarCard,
  Card,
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

export function HomePage() {
  const { addItem, toggleWishlist, wishlistIds } = useCart();
  const { showToast } = useToast();
  const [newsletterEmail, setNewsletterEmail] = useState('');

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

  const heroTitle = settingsQuery.data?.homepageContent?.heroTitle || 'Welcome to Mini Car World';
  const heroSubtitle =
    settingsQuery.data?.homepageContent?.heroSubtitle ||
    "Discover collectible miniature cars and explore the world's most iconic automobiles.";
  const whyItems = settingsQuery.data?.homepageContent?.whyChooseUs?.length
    ? settingsQuery.data.homepageContent.whyChooseUs
    : [
        {
          title: 'Curated Collector Scales',
          description: 'Authentic 1:18, 1:24, 1:43, and 1:64 models inspected before dispatch.',
        },
        {
          title: 'Source-Verified Real Auto Data',
          description: 'Every real-car spec sheet cites official sources with zero guesswork.',
        },
        {
          title: 'Protected Islandwide Delivery',
          description: 'Collector-safe double-walled packaging with LKR checkout flexibility.',
        },
      ];

  return (
    <>
      <Helmet>
        <title>Mini Car World — Collectible Miniature Cars &amp; Real Auto Encyclopedia</title>
        <meta
          name="description"
          content="Shop authentic die-cast miniature cars in Sri Lanka and explore source-verified real full-size automobile specifications and comparisons."
        />
        <link rel="canonical" href={buildCanonicalUrl('/')} />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Mini Car World — Collectible Miniature Cars & Real Auto Encyclopedia"
        />
        <meta
          property="og:description"
          content="Shop authentic die-cast miniature cars in Sri Lanka and explore source-verified real full-size automobile specifications and comparisons."
        />
        <meta property="og:url" content={buildCanonicalUrl('/')} />
        <meta property="og:image" content={buildAbsoluteAssetUrl(heroBanner)} />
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

      {/* Hero inspired by Image 1 */}
      <section className="relative overflow-hidden bg-charcoal text-surfaceWhite">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-neonPink/15 blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-6">
            <Badge variant="pink" className="mb-4">
              Die-Cast Showroom &amp; Auto Encyclopedia
            </Badge>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-surfaceWhite/80 sm:text-lg">
              {heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-neonPinkStrong px-6 text-sm font-semibold text-surfaceWhite shadow-glowPink transition-colors hover:bg-[#ad2068]"
              >
                Explore Mini Cars
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/real-cars"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-softCyan px-6 text-sm font-semibold text-charcoal transition-colors hover:bg-[#93d2e2]"
              >
                Discover Real Cars
                <Car className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-surfaceWhite/15 bg-charcoal shadow-glowPink">
              <img
                src={heroBanner}
                alt="Mini Car World showroom hero composition featuring collectible silhouettes"
                className="aspect-video w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <PageLayout>
        <AdSlotWrapper slotKey="home_below_hero" />

        {/* Featured Mini Cars */}
        <section className="mt-4">
          <SectionHeading
            eyebrow="Showroom Spotlight"
            title="Featured Mini Cars"
            subtitle="Handpicked collector editions ready for display."
            action={
              <Link to="/shop" className="text-sm font-semibold text-neonPinkText hover:underline">
                View all mini cars →
              </Link>
            }
          />
          {featuredQuery.isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <CardSkeleton key={n} />
              ))}
            </div>
          ) : featuredQuery.isError ? (
            <ErrorState
              message="Could not load featured miniature cars."
              onRetry={() => void featuredQuery.refetch()}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredQuery.data?.items.map((item) => {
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

        {/* Explore Real Cars by Manufacturer */}
        <section className="mt-16">
          <SectionHeading
            eyebrow="Full-Size Encyclopedia"
            title="Explore Real Cars by Manufacturer"
            subtitle="Generation-specific technical data verified from manufacturer press kits and official sources."
            action={
              <Link
                to="/real-cars"
                className="text-sm font-semibold text-neonPinkText hover:underline"
              >
                Browse encyclopedia →
              </Link>
            }
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {manufacturersQuery.data?.map((mfg) => (
              <Link
                key={mfg._id}
                to={`/real-cars/${mfg.slug}`}
                className="flex flex-col items-center justify-center rounded-2xl border border-charcoal/10 bg-lightGrey/70 p-4 text-center transition-all hover:-translate-y-0.5 hover:border-neonPinkStrong hover:bg-lightPink/40"
              >
                <span className="font-display text-sm font-bold text-charcoal">{mfg.name}</span>
                <span className="mt-1 text-[11px] text-charcoal/60">{mfg.country}</span>
              </Link>
            ))}
          </div>
        </section>

        <AdSlotWrapper slotKey="home_mid_section" />

        {/* Bestselling Mini Cars */}
        <section className="mt-14">
          <SectionHeading
            eyebrow="Collector Favourites"
            title="Bestselling Mini Cars"
            action={
              <Link
                to="/shop?sort=popular"
                className="text-sm font-semibold text-neonPinkText hover:underline"
              >
                Shop bestsellers →
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestsellingQuery.data?.items.map((item) => {
              const card = mapProductToCard(item);
              return (
                <ProductCard
                  key={card.id}
                  product={card}
                  isWishlisted={wishlistIds.includes(card.id)}
                  onAddToCart={(p) => {
                    addItem(p.id, 1);
                    showToast({ variant: 'success', title: 'Added to Cart', description: p.name });
                  }}
                  onToggleWishlist={(p) => toggleWishlist(p.id)}
                />
              );
            })}
          </div>
        </section>

        {/* New Arrivals */}
        <section className="mt-14">
          <SectionHeading
            eyebrow="Fresh Releases"
            title="New Arrivals"
            action={
              <Link
                to="/shop?sort=newest"
                className="text-sm font-semibold text-neonPinkText hover:underline"
              >
                Explore latest →
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newestQuery.data?.items.map((item) => {
              const card = mapProductToCard(item);
              return (
                <ProductCard
                  key={card.id}
                  product={card}
                  isWishlisted={wishlistIds.includes(card.id)}
                  onAddToCart={(p) => {
                    addItem(p.id, 1);
                    showToast({ variant: 'success', title: 'Added to Cart', description: p.name });
                  }}
                  onToggleWishlist={(p) => toggleWishlist(p.id)}
                />
              );
            })}
          </div>
        </section>

        {/* Popular Real Cars */}
        <section className="mt-16">
          <SectionHeading
            eyebrow="Verified Spec Sheets"
            title="Popular Real Cars"
            subtitle="Compare horsepower, 0–100 km/h, drivetrain, and dimensions across iconic generations."
            action={
              <Link
                to="/compare"
                className="text-sm font-semibold text-neonPinkText hover:underline"
              >
                Compare cars side by side →
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularCarsQuery.data?.items.map((car) => (
              <CarCard key={car._id} car={mapCarToCard(car)} />
            ))}
          </div>
        </section>

        {/* Latest Articles */}
        <section className="mt-16">
          <SectionHeading
            eyebrow="Editorial Journal"
            title="Latest Articles"
            action={
              <Link to="/blog" className="text-sm font-semibold text-neonPinkText hover:underline">
                Read all articles →
              </Link>
            }
          />
          <div className="grid gap-6 md:grid-cols-3">
            {articlesQuery.data?.items.map((article) => (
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
                  <Badge variant="pink" className="self-start">
                    {article.category?.name ?? 'Journal'}
                  </Badge>
                  <Link
                    to={`/blog/${article.slug}`}
                    className="mt-2 font-display text-lg font-bold text-charcoal hover:text-neonPinkText"
                  >
                    {article.title}
                  </Link>
                  <p className="mt-2 line-clamp-2 text-sm text-charcoal/70">{article.excerpt}</p>
                  <Link
                    to={`/blog/${article.slug}`}
                    className="mt-auto pt-4 text-xs font-semibold text-neonPinkText hover:underline"
                  >
                    Read article →
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="mt-16 rounded-2xl bg-lightGrey p-8 sm:p-10">
          <SectionHeading
            eyebrow="Our Standards"
            title="Why Choose Mini Car World"
            align="center"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {whyItems.map((item, idx) => (
              <Card key={item.title} className="bg-surfaceWhite">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-lightPink text-neonPinkText">
                  {idx === 0 ? (
                    <Sparkles className="h-5 w-5" />
                  ) : idx === 1 ? (
                    <ShieldCheck className="h-5 w-5" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5" />
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-charcoal">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{item.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Approved Customer Reviews (only real approved reviews, never fabricated) */}
        {settingsQuery.data?.homepageContent?.showCustomerReviews !== false && (
          <section className="mt-14">
            <SectionHeading
              eyebrow="Verified Buyers"
              title="Customer Reviews"
              subtitle="Reviews shown here are submitted exclusively by verified purchasers and moderated by our team."
            />
            {reviewsQuery.data && reviewsQuery.data.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-3">
                {reviewsQuery.data.map((rev) => (
                  <Card key={rev._id}>
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-charcoal">
                      {rev.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-charcoal/75">{rev.comment}</p>
                    <p className="mt-3 text-xs font-semibold text-charcoal/60">
                      — {rev.user?.name ?? 'Verified Collector'}
                    </p>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-lightPink/35 text-center">
                <p className="text-sm text-charcoal/75">
                  No published customer reviews yet. Verified buyers can leave the first review on
                  any purchased miniature car!
                </p>
              </Card>
            )}
          </section>
        )}

        {/* Newsletter Subscription */}
        <section className="mt-14 rounded-2xl bg-charcoal p-8 text-surfaceWhite sm:p-10">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Badge variant="cyan">Collector Dispatch</Badge>
              <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
                Get New Scale Releases &amp; Spec Guides
              </h2>
              <p className="mt-2 text-sm text-surfaceWhite/75">
                Receive restock alerts on limited 1:18 &amp; 1:64 die-casts and newly published real
                automobile breakdowns.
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
                className="h-12 flex-1 rounded-xl border border-surfaceWhite/20 bg-surfaceWhite px-4 text-sm text-charcoal"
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
