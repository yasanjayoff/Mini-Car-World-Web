import { useMutation, useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Heart, Minus, Plus, ShoppingBag, Star, ZoomIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Breadcrumbs,
  Button,
  DataTable,
  ErrorState,
  Input,
  Modal,
  PageLayout,
  ProductCard,
  SectionHeading,
  Select,
  Skeleton,
  Textarea,
} from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { useToast } from '@/hooks/useToast';
import type { ApiEnvelope } from '@/services/api';
import { submitProductReviewApi } from '@/services/commerceApi';
import { fetchProductDetail, mapProductToCard } from '@/services/publicApi';
import { cn } from '@/utils/cn';
import { calculateDiscountedPrice, formatLkr } from '@/utils/format';
import {
  buildAbsoluteAssetUrl,
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildProductJsonLd,
} from '@/utils/seo';

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem, toggleWishlist, wishlistIds } = useCart();
  const { showToast } = useToast();
  const { items: recentlyViewed, recordView } = useRecentlyViewed();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState('5');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  const reviewMutation = useMutation({
    mutationFn: (payload: { rating: number; title: string; comment: string }) =>
      submitProductReviewApi(slug, payload),
    onSuccess: () => {
      setReviewTitle('');
      setReviewComment('');
      showToast({
        variant: 'success',
        title: 'Review Submitted',
        description: 'Your verified-buyer review has been queued for moderation.',
      });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      showToast({
        variant: 'error',
        title: 'Could not submit review',
        description: err.response?.data?.message || 'Only verified buyers can submit a review.',
      });
    },
  });

  const query = useQuery({
    queryKey: ['product-detail', slug],
    queryFn: () => fetchProductDetail(slug),
    enabled: Boolean(slug),
  });

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    if (query.data?.product) {
      recordView(mapProductToCard(query.data.product));
    }
  }, [query.data?.product, recordView]);

  if (query.isLoading) {
    return (
      <PageLayout>
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </PageLayout>
    );
  }

  if (query.isError || !query.data) {
    return (
      <PageLayout>
        <ErrorState
          title="Miniature car not found"
          message="We couldn't load this collectible model."
          onRetry={() => void query.refetch()}
        />
      </PageLayout>
    );
  }

  const { product, reviews, relatedProducts } = query.data;
  const images = product.images.length
    ? product.images
    : [{ url: '/images/placeholders/diecast-studio.svg', alt: product.name }];
  const activeImage = images[selectedImageIdx] ?? images[0];
  const finalPrice = calculateDiscountedPrice(product.price, product.discountPercent);
  const inStock = product.stock > 0;
  const isWishlisted = wishlistIds.includes(product._id);

  const specRows = [
    { label: 'Die-Cast Brand', value: product.brand?.name ?? 'N/A' },
    { label: 'Scale', value: product.scale },
    { label: 'Model Represented', value: product.modelRepresented },
    { label: 'Vehicle Manufacturer', value: product.vehicleManufacturer?.name ?? 'Independent' },
    { label: 'Condition', value: product.condition },
    { label: 'Material', value: product.material || 'Die-cast Metal' },
    { label: 'Colour', value: product.colour || 'Standard' },
    { label: 'Dimensions', value: product.dimensions || 'Standard scale' },
    ...Object.entries(product.specifications ?? {})
      .filter(
        ([label]) =>
          ![
            'die-cast brand',
            'scale',
            'model represented',
            'vehicle manufacturer',
            'condition',
            'material',
            'colour',
            'color',
            'dimensions',
          ].includes(label.trim().toLowerCase()),
      )
      .map(([label, value]) => ({ label, value })),
  ];

  const handleAddToCart = () => {
    addItem(product._id, quantity);
    showToast({
      variant: 'success',
      title: 'Added to Cart',
      description: `${quantity} × ${product.name}`,
    });
  };

  const handleBuyNow = () => {
    addItem(product._id, quantity);
    navigate('/checkout');
  };

  const recentOthers = recentlyViewed.filter((item) => item.id !== product._id).slice(0, 4);

  return (
    <>
      <Helmet>
        <title>{product.name} | Mini Car World</title>
        <meta name="description" content={product.description.slice(0, 155)} />
        <link rel="canonical" href={buildCanonicalUrl(`/shop/product/${product.slug}`)} />
        <meta property="og:type" content="product" />
        <meta property="og:title" content={`${product.name} | Mini Car World`} />
        <meta property="og:description" content={product.description.slice(0, 155)} />
        <meta property="og:url" content={buildCanonicalUrl(`/shop/product/${product.slug}`)} />
        <meta property="og:image" content={buildAbsoluteAssetUrl(activeImage.url)} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(buildProductJsonLd(product))}</script>
        <script type="application/ld+json">
          {JSON.stringify(
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Mini Car Shop', path: '/shop' },
              { name: product.name, path: `/shop/product/${product.slug}` },
            ]),
          )}
        </script>
      </Helmet>

      <PageLayout>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Mini Car Shop', to: '/shop' },
            { label: product.name },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-charcoal/10 bg-lightGrey">
              <img
                src={activeImage.url}
                alt={activeImage.alt}
                className="aspect-[4/3] w-full cursor-zoom-in object-cover"
                onClick={() => setZoomOpen(true)}
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom product image"
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-obsidian/80 px-3 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-obsidian"
              >
                <ZoomIn className="h-4 w-4" /> Zoom
              </button>
            </div>
            {images.length > 1 && (
              <div className="flex flex-wrap gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.url + idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={cn(
                      'overflow-hidden rounded-xl border-2 transition-[opacity,border-color] duration-150',
                      idx === selectedImageIdx
                        ? 'border-neonPinkStrong'
                        : 'border-transparent opacity-70 hover:opacity-100',
                    )}
                  >
                    <img src={img.url} alt={img.alt} className="h-16 w-22 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="text-sm font-medium text-mutedInk tabular-nums">
                {product.brand?.name} · {product.scale} · {product.condition}
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
                {product.name}
              </h1>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 border-y border-charcoal/10 py-4 tabular-nums">
              <span className="font-display text-3xl font-bold text-charcoal">
                {formatLkr(finalPrice)}
              </span>
              {product.discountPercent > 0 && (
                <>
                  <span className="text-base text-mutedInk line-through">
                    {formatLkr(product.price)}
                  </span>
                  <span className="text-sm font-semibold text-neonPinkText">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
              <span
                className={cn(
                  'ml-auto text-sm font-semibold',
                  inStock
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-700 dark:text-red-400',
                )}
              >
                {inStock ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            <p className="max-w-[60ch] text-base leading-relaxed text-charcoal/85">
              {product.description}
            </p>

            {product.vehicleManufacturer && (
              <p className="text-sm text-mutedInk">
                Full-size marque archive:{' '}
                <Link
                  to={`/real-cars/${product.vehicleManufacturer.slug}`}
                  className="font-semibold text-neonPinkText hover:underline"
                >
                  Explore {product.vehicleManufacturer.name} real cars →
                </Link>
              </p>
            )}

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-12 items-center rounded-xl border border-charcoal/20 bg-surfaceWhite tabular-nums">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={!inStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 text-charcoal disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={!inStock || quantity >= product.stock}
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="px-3.5 text-charcoal disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  disabled={!inStock}
                  onClick={handleAddToCart}
                  leftIcon={<ShoppingBag className="h-4 w-4" />}
                  className="flex-1"
                >
                  Add to Cart
                </Button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product._id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  aria-pressed={isWishlisted}
                  className={cn(
                    'inline-flex h-12 w-12 items-center justify-center rounded-xl border transition-colors duration-150',
                    isWishlisted
                      ? 'border-neonPinkStrong bg-lightPink text-neonPinkText'
                      : 'border-charcoal/20 bg-surfaceWhite text-charcoal hover:bg-lightGrey',
                  )}
                >
                  <Heart className={cn('h-5 w-5', isWishlisted && 'fill-current')} />
                </button>
              </div>

              <Button
                variant="secondary"
                size="lg"
                disabled={!inStock}
                onClick={handleBuyNow}
                className="w-full"
              >
                Buy Now
              </Button>
            </div>

            <AdSlotWrapper slotKey="product_below_info" />
          </div>
        </div>

        <section className="mt-16">
          <SectionHeading title="Model specifications" />
          <DataTable
            columns={[
              {
                key: 'label',
                header: 'Attribute',
                render: (r) => <span className="font-semibold text-charcoal">{r.label}</span>,
              },
              { key: 'value', header: 'Detail', render: (r) => r.value },
            ]}
            rows={specRows}
            rowKey={(r) => r.label}
          />
        </section>

        <section className="mt-16">
          <SectionHeading
            title="Verified buyer reviews"
            subtitle="Only customers who have purchased this model can submit reviews."
          />
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-charcoal/10 bg-surfaceWhite/75 p-6 backdrop-blur-sm">
              <p className="text-base text-mutedInk">
                No verified reviews yet for this miniature car.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="rounded-2xl border border-charcoal/10 bg-surfaceWhite p-6"
                >
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-charcoal">
                    {rev.title}
                  </h3>
                  <p className="mt-2 text-base text-mutedInk">{rev.comment}</p>
                  <p className="mt-3 text-sm text-charcoal/65">{rev.user?.name ?? 'Buyer'}</p>
                </article>
              ))}
            </div>
          )}

          {user && (
            <div className="mt-8 rounded-2xl border border-charcoal/10 bg-surfaceWhite p-6">
              <h3 className="font-display text-lg font-bold text-charcoal">
                Write a verified buyer review
              </h3>
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  reviewMutation.mutate({
                    rating: Number(reviewRating),
                    title: reviewTitle.trim(),
                    comment: reviewComment.trim(),
                  });
                }}
                className="mt-4 space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select
                    label="Rating"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(e.target.value)}
                    options={[
                      { label: '5 Stars — Excellent', value: '5' },
                      { label: '4 Stars — Very Good', value: '4' },
                      { label: '3 Stars — Good', value: '3' },
                      { label: '2 Stars — Fair', value: '2' },
                      { label: '1 Star — Poor', value: '1' },
                    ]}
                  />
                  <Input
                    label="Review Headline"
                    required
                    minLength={3}
                    maxLength={120}
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g. Crisp paint and detailing"
                  />
                </div>
                <Textarea
                  label="Your Review"
                  required
                  minLength={10}
                  maxLength={1500}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your thoughts on build quality, scale accuracy, and packaging..."
                />
                <Button type="submit" variant="outline" isLoading={reviewMutation.isPending}>
                  Submit Review
                </Button>
              </form>
            </div>
          )}
        </section>

        <AdSlotWrapper slotKey="product_mid" />

        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <SectionHeading title="Related miniature cars" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => {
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
                        description: p.name,
                      });
                    }}
                    onToggleWishlist={(p) => toggleWishlist(p.id)}
                  />
                );
              })}
            </div>
          </section>
        )}

        {recentOthers.length > 0 && (
          <section className="mt-16">
            <SectionHeading title="Recently viewed" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {recentOthers.map((card) => (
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
              ))}
            </div>
          </section>
        )}
      </PageLayout>

      <Modal isOpen={zoomOpen} onClose={() => setZoomOpen(false)} title={product.name} size="xl">
        <img
          src={activeImage.url}
          alt={activeImage.alt}
          className="max-h-[75vh] w-full rounded-xl object-contain"
        />
      </Modal>
    </>
  );
}
