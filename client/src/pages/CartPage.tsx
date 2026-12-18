import { useQuery } from '@tanstack/react-query';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import {
  Breadcrumbs,
  Button,
  EmptyState,
  PageLayout,
  Skeleton,
} from '@/components';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { fetchServerCartApi, quoteGuestCartApi } from '@/services/commerceApi';
import { formatLkr } from '@/utils/format';

export function CartPage() {
  const { user } = useAuth();
  const { items, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  const cartQuery = useQuery({
    queryKey: ['cart-view', Boolean(user), items],
    queryFn: () => (user ? fetchServerCartApi() : quoteGuestCartApi(items)),
  });

  const lines = cartQuery.data?.items ?? [];
  const summary = cartQuery.data?.summary;

  return (
    <>
      <Helmet>
        <title>Shopping Cart | Mini Car World</title>
      </Helmet>

      <PageLayout>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shopping Cart' }]} />

        <div className="mb-8 border-b border-charcoal/10 pb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            Shopping cart
          </h1>
          <p className="mt-2 max-w-[58ch] text-base text-mutedInk">
            All prices, discounts, and islandwide delivery fees are calculated live in LKR.
          </p>
        </div>

        {cartQuery.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : lines.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            description="Browse our miniature die-cast collection to add models to your cart."
            actionLabel="Explore Mini Car Shop"
            onAction={() => navigate('/shop')}
            icon={<ShoppingBag className="h-6 w-6" />}
          />
        ) : (
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="divide-y divide-charcoal/10 border-y border-charcoal/10 lg:col-span-8">
              {lines.map((line) => (
                <div
                  key={line.productId}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/shop/product/${line.slug}`}
                    className="h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-charcoal/10 bg-lightGrey"
                  >
                    <img
                      src={line.imageUrl}
                      alt={line.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-mutedInk tabular-nums">
                      {line.brandName} · {line.scale}
                    </p>
                    <Link
                      to={`/shop/product/${line.slug}`}
                      className="mt-0.5 block font-display text-base font-bold text-charcoal hover:text-neonPinkText"
                    >
                      {line.name}
                    </Link>
                    <div className="mt-1.5 flex items-baseline gap-2 text-sm tabular-nums">
                      <span className="font-semibold text-charcoal">
                        {formatLkr(line.finalUnitPrice)}
                      </span>
                      {line.discountPercent > 0 && (
                        <span className="text-sm text-mutedInk line-through">
                          {formatLkr(line.unitPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-5 sm:justify-end">
                    <div className="inline-flex h-10 items-center rounded-xl border border-charcoal/20 tabular-nums">
                      <button
                        type="button"
                        aria-label={`Decrease ${line.name} quantity`}
                        onClick={() => updateQuantity(line.productId, line.quantity - 1)}
                        className="px-2.5 text-charcoal hover:bg-lightGrey"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${line.name} quantity`}
                        disabled={line.quantity >= line.stock}
                        onClick={() => updateQuantity(line.productId, line.quantity + 1)}
                        className="px-2.5 text-charcoal hover:bg-lightGrey disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="min-w-24 text-right tabular-nums">
                      <p className="font-display text-base font-bold text-charcoal">
                        {formatLkr(line.lineTotal)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(line.productId)}
                        className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-red-700 hover:underline dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="sticky top-24 space-y-5 rounded-2xl border border-charcoal/10 bg-surfaceWhite/80 p-6 shadow-card backdrop-blur-sm">
                <h2 className="font-display text-lg font-bold text-charcoal">Order summary</h2>
                <dl className="space-y-3 text-sm tabular-nums">
                  <div className="flex justify-between">
                    <dt className="text-mutedInk">Subtotal</dt>
                    <dd className="font-semibold text-charcoal">
                      {formatLkr(summary?.subtotal ?? 0)}
                    </dd>
                  </div>
                  {(summary?.discountTotal ?? 0) > 0 && (
                    <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                      <dt>Discount savings</dt>
                      <dd className="font-semibold">-{formatLkr(summary!.discountTotal)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-mutedInk">Estimated delivery</dt>
                    <dd className="font-semibold text-charcoal">
                      {summary?.deliveryFee === 0 ? 'Free' : formatLkr(summary?.deliveryFee ?? 0)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-charcoal/10 pt-3 text-base font-bold text-charcoal">
                    <dt>Total</dt>
                    <dd>{formatLkr(summary?.total ?? 0)}</dd>
                  </div>
                </dl>

                {summary && summary.deliveryFee > 0 && (
                  <p className="rounded-xl border border-charcoal/10 bg-surfaceWhite p-3.5 text-sm text-charcoal/80 tabular-nums">
                    Free islandwide delivery on orders of{' '}
                    <strong>{formatLkr(summary.freeDeliveryThresholdLkr)}</strong> or more.
                  </p>
                )}

                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to Checkout
                </Button>
                <Link
                  to="/shop"
                  className="block text-center text-sm font-medium text-mutedInk hover:text-neonPinkText"
                >
                  ← Continue shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </PageLayout>
    </>
  );
}
