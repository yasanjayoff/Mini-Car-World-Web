import { useMutation, useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Heart, Minus, Plus, ShoppingBag, Star, ZoomIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  buildAbsoluteAssetUrl,
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildProductJsonLd,
} from '@/utils/seo';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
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
import { calculateDiscountedPrice, formatLkr } from '@/utils/format';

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
          <div className="lg:col-span-6 space-y-4">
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
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-charcoal/80 px-3 py-1.5 text-xs font-semibold text-surfaceWhite hover:bg-charcoal"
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
                    className={`overflow-hidden rounded-xl border-2 transition-all ${
                      idx === selectedImageIdx
                        ? 'border-neonPinkStrong'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt={img.alt} className="h-16 w-20 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="dark">{product.scale}</Badge>
              <Badge variant="pink">{product.brand?.name}</Badge>
              <Badge variant="cyan">{product.condition}</Badge>
              <Badge variant={inStock ? 'success' : 'danger'}>
                {inStock ? `${product.stock} in stock` : 'Out of stock'}
              </Badge>
            </div>

            <h1 className="font-display text-3xl font-extrabold text-charcoal">{product.name}</h1>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-bold text-charcoal">
                {formatLkr(finalPrice)}
              </span>
              {product.discountPercent > 0 && (
                <>
                  <span className="text-base text-charcoal/50 line-through">
                    {formatLkr(product.price)}
                  </span>
                  <Badge variant="pink">Save {product.discountPercent}%</Badge>
                </>
              )}
            </div>

            <p className="text-sm leading-relaxed text-charcoal/80">{product.description}</p>

            {product.vehicleManufacturer && (
              <p className="text-xs font-medium text-charcoal/70">
                Real vehicle marque:{' '}
                <Link
                  to={`/real-cars/${product.vehicleManufacturer.slug}`}
                  className="font-semibold text-neonPinkText hover:underline"
                >
                  Explore {product.vehicleManufacturer.name} real cars →
                </Link>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex h-11 items-center rounded-xl border border-charcoal/20 bg-surfaceWhite">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={!inStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 text-charcoal disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-8 text-center text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!inStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-3 text-charcoal disabled:opacity-40"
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
              >
                Add to Cart
              </Button>
              <Button variant="secondary" size="lg" disabled={!inStock} onClick={handleBuyNow}>
                Buy Now
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => toggleWishlist(product._id)}
                leftIcon={
                  <Heart
                    className={`h-4 w-4 ${isWishlisted ? 'fill-current text-neonPinkText' : ''}`}
                  />
                }
              >
                {isWishlisted ? 'Saved' : 'Wishlist'}
              </Button>
            </div>

            <AdSlotWrapper slotKey="product_below_info" />
          </div>
        </div>

        <section className="mt-14">
          <SectionHeading eyebrow="Model Details" title="Specifications" />
          <DataTable
            columns={[
              { key: 'label', header: 'Attribute', render: (r) => <strong>{r.label}</strong> },
              { key: 'value', header: 'Detail', render: (r) => r.value },
            ]}
            rows={specRows}
            rowKey={(r) => r.label}
          />
        </section>

        <section className="mt-14">
          <SectionHeading
            eyebrow="Collector Feedback"
            title="Verified Customer Reviews"
            subtitle="Only customers who have purchased this model can submit reviews."
          />
          {reviews.length === 0 ? (
            <Card>
              <p className="text-sm text-charcoal/70">
                No verified reviews yet for this miniature car.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.map((rev) => (
                <Card key={rev._id}>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-charcoal">
                    {rev.title}
                  </h3>
                  <p className="mt-1 text-sm text-charcoal/80">{rev.comment}</p>
                  <p className="mt-2 text-xs text-charcoal/60">— {rev.user?.name ?? 'Buyer'}</p>
                </Card>
              ))}
            </div>
          )}

          {user && (
            <Card className="mt-6">
              <h3 className="font-display text-base font-bold text-charcoal">
                Write a Verified Buyer Review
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
                className="mt-4 space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-2">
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
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g. Crisp paint and detailing"
                  />
                </div>
                <Textarea
                  label="Your Review"
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your thoughts on build quality, scale accuracy, and packaging..."
                />
                <Button type="submit" variant="outline" isLoading={reviewMutation.isPending}>
                  Submit Review
                </Button>
              </form>
            </Card>
          )}
        </section>

        <AdSlotWrapper slotKey="product_mid" />

        {relatedProducts.length > 0 && (
          <section className="mt-14">
            <SectionHeading eyebrow="You May Also Like" title="Related Miniature Cars" />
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
          <section className="mt-14">
            <SectionHeading eyebrow="Your History" title="Recently Viewed" />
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
