import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Badge, Card, DataTable, ErrorState, SectionHeading, Select, Skeleton } from '@/components';
import { fetchAdminDashboardApi } from '@/services/adminApi';
import { formatLkr } from '@/utils/format';

export function AdminOverviewPage() {
  const [days, setDays] = useState('14');

  const query = useQuery({
    queryKey: ['admin-dashboard', days],
    queryFn: () => fetchAdminDashboardApi(Number(days)),
  });

  if (query.isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <ErrorState message="Unable to load admin analytics." onRetry={() => void query.refetch()} />
    );
  }

  const { kpis, lowStockProducts, recentOrders, dailySales } = query.data;
  const maxRevenue = Math.max(1, ...dailySales.map((d) => d.revenue));

  return (
    <>
      <Helmet>
        <title>Admin Overview | Mini Car World</title>
      </Helmet>

      <div className="space-y-8">
        <SectionHeading
          title="Store & Encyclopedia Overview"
          action={
            <div className="w-44">
              <Select
                label="Date Range"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                options={[
                  { label: 'Last 7 days', value: '7' },
                  { label: 'Last 14 days', value: '14' },
                  { label: 'Last 30 days', value: '30' },
                ]}
              />
            </div>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 tabular-nums">
          <Card>
            <p className="text-sm font-medium text-mutedInk">Total sales</p>
            <p className="mt-2 font-display text-2xl font-bold text-charcoal">
              {formatLkr(kpis.totalSalesLkr)}
            </p>
          </Card>
          <Card>
            <p className="text-sm font-medium text-mutedInk">Total orders</p>
            <p className="mt-2 font-display text-2xl font-bold text-charcoal">
              {kpis.totalOrders}
            </p>
          </Card>
          <Card>
            <p className="text-sm font-medium text-mutedInk">Mini car catalog</p>
            <p className="mt-2 font-display text-2xl font-bold text-charcoal">
              {kpis.totalProducts}
            </p>
          </Card>
          <Card>
            <p className="text-sm font-medium text-mutedInk">Registered customers</p>
            <p className="mt-2 font-display text-2xl font-bold text-charcoal">
              {kpis.totalCustomers}
            </p>
          </Card>
        </div>

        <Card>
          <h2 className="font-display text-base font-bold text-charcoal">
            Sales revenue ({days} days)
          </h2>
          {dailySales.length === 0 ? (
            <p className="mt-4 text-sm text-mutedInk">
              No non-cancelled order revenue recorded in this window yet.
            </p>
          ) : (
            <div className="mt-5 flex h-44 items-end gap-3 overflow-x-auto pt-4 tabular-nums">
              {dailySales.map((d) => {
                const heightPct = Math.max(8, Math.round((d.revenue / maxRevenue) * 100));
                return (
                  <div key={d.date} className="flex min-w-12 flex-1 flex-col items-center gap-1.5">
                    <span className="text-xs font-medium text-mutedInk">
                      {formatLkr(d.revenue)}
                    </span>
                    <div
                      title={`${d.date}: ${formatLkr(d.revenue)} (${d.orders} orders)`}
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-10 rounded-t-lg bg-neonPinkStrong transition-[height] duration-200"
                    />
                    <span className="text-xs text-mutedInk">{d.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <div className="grid gap-6 xl:grid-cols-2">
          <div>
            <h2 className="mb-3 font-display text-base font-bold text-charcoal">
              Low-stock alerts (≤ 5)
            </h2>
            <DataTable
              columns={[
                { key: 'name', header: 'Product', render: (p) => p.name },
                { key: 'scale', header: 'Scale', render: (p) => <Badge>{p.scale}</Badge> },
                {
                  key: 'stock',
                  header: 'Stock',
                  render: (p) => (
                    <Badge variant={p.stock === 0 ? 'danger' : 'warning'}>{p.stock}</Badge>
                  ),
                },
              ]}
              rows={lowStockProducts}
              rowKey={(p) => p._id}
              emptyMessage="All active products are well-stocked."
            />
          </div>

          <div>
            <h2 className="mb-3 font-display text-base font-bold text-charcoal">Recent orders</h2>
            <DataTable
              columns={[
                { key: 'ref', header: 'Ref', render: (o) => <strong>{o.orderRef}</strong> },
                {
                  key: 'customer',
                  header: 'Customer',
                  render: (o) => o.customer?.name ?? o.deliveryAddress.fullName,
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (o) => <Badge variant="pink">{o.orderStatus}</Badge>,
                },
                { key: 'total', header: 'Total', render: (o) => formatLkr(o.total) },
              ]}
              rows={recentOrders}
              rowKey={(o) => o._id}
              emptyMessage="No orders placed yet."
            />
          </div>
        </div>
      </div>
    </>
  );
}
