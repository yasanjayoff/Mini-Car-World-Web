import { useQuery } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { Badge, Breadcrumbs, Card, ErrorState, PageLayout, Skeleton } from '@/components';
import { fetchMyOrderByIdApi } from '@/services/commerceApi';
import { fetchPublicSettings } from '@/services/publicApi';
import { formatLkr } from '@/utils/format';

export function OrderConfirmationPage() {
  const { orderRef = '' } = useParams();

  const orderQuery = useQuery({
    queryKey: ['order-detail', orderRef],
    queryFn: () => fetchMyOrderByIdApi(orderRef),
    enabled: Boolean(orderRef),
  });
  const settingsQuery = useQuery({ queryKey: ['public-settings'], queryFn: fetchPublicSettings });

  if (orderQuery.isLoading) {
    return (
      <PageLayout narrow>
        <Skeleton className="h-48 w-full" />
      </PageLayout>
    );
  }

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <PageLayout narrow>
        <ErrorState
          title="Order not found"
          message="We could not locate this order under your account."
          onRetry={() => void orderQuery.refetch()}
        />
      </PageLayout>
    );
  }

  const order = orderQuery.data;

  return (
    <>
      <Helmet>
        <title>Order {order.orderRef} | Mini Car World</title>
      </Helmet>

      <PageLayout narrow>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'My Orders', to: '/account/orders' },
            { label: order.orderRef },
          ]}
        />

        <Card className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-neonPinkText">
                Order Reference {order.orderRef}
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-charcoal">
                Thank you for your order!
              </h1>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge variant="pink">Status: {order.orderStatus}</Badge>
                <Badge variant={order.paymentStatus === 'Paid' ? 'success' : 'warning'}>
                  Payment: {order.paymentStatus}
                </Badge>
              </div>
            </div>
          </div>

          {order.paymentMethod === 'bank_transfer' &&
            order.paymentStatus !== 'Paid' &&
            settingsQuery.data?.bankDetails && (
              <div className="rounded-xl border border-softCyan bg-softCyan/20 p-4 text-sm">
                <p className="font-bold text-charcoal">Bank Transfer Instructions</p>
                <p className="mt-1 text-xs text-charcoal/80">
                  Please use <strong>{order.orderRef}</strong> as your transfer reference:
                </p>
                <ul className="mt-2 space-y-1 text-xs text-charcoal">
                  <li>
                    Bank: {settingsQuery.data.bankDetails.bankName} (
                    {settingsQuery.data.bankDetails.branch})
                  </li>
                  <li>Account Name: {settingsQuery.data.bankDetails.accountName}</li>
                  <li>Account Number: {settingsQuery.data.bankDetails.accountNumber}</li>
                </ul>
              </div>
            )}

          <div>
            <h2 className="font-display text-base font-bold text-charcoal">Items Ordered</h2>
            <ul className="mt-2 divide-y divide-charcoal/10 text-sm">
              {order.items.map((item) => (
                <li key={item.slug} className="flex justify-between py-2.5">
                  <span>
                    {item.name} ({item.scale}) × {item.quantity}
                  </span>
                  <span className="font-semibold">{formatLkr(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-charcoal/10 pt-3 text-base font-bold">
              <span>Total</span>
              <span>{formatLkr(order.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to={`/account/orders/${order._id}`}
              className="inline-flex h-10 items-center rounded-xl bg-neonPinkStrong px-4 text-sm font-semibold text-white"
            >
              Track Order
            </Link>
            <Link
              to="/shop"
              className="inline-flex h-10 items-center rounded-xl border border-charcoal/20 px-4 text-sm font-semibold text-charcoal"
            >
              Continue Shopping
            </Link>
          </div>
        </Card>
      </PageLayout>
    </>
  );
}
