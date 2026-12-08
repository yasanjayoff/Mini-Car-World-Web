import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  Input,
  Pagination,
  SectionHeading,
  Select,
} from '@/components';
import { useToast } from '@/hooks/useToast';
import {
  adminFetchCustomersApi,
  adminFetchOrdersApi,
  adminToggleCustomerStatusApi,
  adminUpdateOrderApi,
} from '@/services/adminApi';
import type { AdminCustomerDTO } from '@/services/adminApi';
import type { OrderStatus, PaymentStatus } from '@/services/commerceApi';
import { formatLkr } from '@/utils/format';

export function AdminOrdersPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ['admin-orders', q, status, page],
    queryFn: () => adminFetchOrdersApi({ q: q || undefined, status: status || undefined, page }),
  });

  const updateMut = useMutation({
    mutationFn: ({
      id,
      orderStatus,
      paymentStatus,
    }: {
      id: string;
      orderStatus?: OrderStatus;
      paymentStatus?: PaymentStatus;
    }) => adminUpdateOrderApi(id, { orderStatus, paymentStatus }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-orders'] });
      showToast({ variant: 'success', title: 'Order Updated' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Admin Orders | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <SectionHeading eyebrow="Fulfilment" title="Customer Orders" />
        <div className="grid gap-3 sm:grid-cols-2 max-w-xl">
          <Input
            label="Order Ref"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="MCW-2026-..."
          />
          <Select
            label="Filter Status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            placeholderOption="All Statuses"
            options={[
              { label: 'Pending', value: 'Pending' },
              { label: 'Confirmed', value: 'Confirmed' },
              { label: 'Processing', value: 'Processing' },
              { label: 'Shipped', value: 'Shipped' },
              { label: 'Delivered', value: 'Delivered' },
              { label: 'Cancelled', value: 'Cancelled' },
            ]}
          />
        </div>

        <DataTable
          columns={[
            { key: 'ref', header: 'Order Ref', render: (o) => <strong>{o.orderRef}</strong> },
            {
              key: 'cust',
              header: 'Customer',
              render: (o) => (
                <div>
                  <p className="font-medium">{o.customer?.name ?? o.deliveryAddress.fullName}</p>
                  <p className="text-xs text-charcoal/60">{o.deliveryAddress.city}</p>
                </div>
              ),
            },
            { key: 'total', header: 'Total', render: (o) => formatLkr(o.total) },
            {
              key: 'orderStatus',
              header: 'Order Status',
              render: (o) => (
                <select
                  aria-label={`Order status for ${o.orderRef}`}
                  value={o.orderStatus}
                  onChange={(e) =>
                    updateMut.mutate({ id: o._id, orderStatus: e.target.value as OrderStatus })
                  }
                  className="rounded-lg border border-charcoal/20 bg-surfaceWhite px-2 py-1 text-xs"
                >
                  {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ),
                  )}
                </select>
              ),
            },
            {
              key: 'paymentStatus',
              header: 'Payment',
              render: (o) => (
                <select
                  aria-label={`Payment status for ${o.orderRef}`}
                  value={o.paymentStatus}
                  onChange={(e) =>
                    updateMut.mutate({ id: o._id, paymentStatus: e.target.value as PaymentStatus })
                  }
                  className="rounded-lg border border-charcoal/20 bg-surfaceWhite px-2 py-1 text-xs"
                >
                  {['Unpaid', 'Pending', 'Paid', 'Failed', 'Refunded'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              ),
            },
          ]}
          rows={query.data?.items ?? []}
          rowKey={(o) => o._id}
        />

        <Pagination
          page={query.data?.meta?.page ?? page}
          totalPages={query.data?.meta?.totalPages ?? 1}
          onPageChange={setPage}
        />
      </div>
    </>
  );
}

export function AdminCustomersPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [toggleTarget, setToggleTarget] = useState<AdminCustomerDTO | null>(null);

  const query = useQuery({
    queryKey: ['admin-customers', q, page],
    queryFn: () => adminFetchCustomersApi({ q: q || undefined, page }),
  });

  const toggleMut = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminToggleCustomerStatusApi(id, isActive),
    onSuccess: () => {
      setToggleTarget(null);
      void qc.invalidateQueries({ queryKey: ['admin-customers'] });
      showToast({ variant: 'success', title: 'Customer Account Updated' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Admin Customers | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <SectionHeading eyebrow="Users" title="Customer Accounts" />
        <div className="max-w-sm">
          <Input
            label="Search customers"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Name or email..."
          />
        </div>
        <DataTable
          columns={[
            { key: 'name', header: 'Name', render: (c) => <strong>{c.name}</strong> },
            { key: 'email', header: 'Email', render: (c) => c.email },
            { key: 'phone', header: 'Phone', render: (c) => c.phone || '-' },
            {
              key: 'status',
              header: 'Status',
              render: (c) => (
                <Badge variant={c.isActive ? 'success' : 'danger'}>
                  {c.isActive ? 'Active' : 'Inactive'}
                </Badge>
              ),
            },
            {
              key: 'action',
              header: 'Action',
              render: (c) => (
                <Button
                  size="sm"
                  variant={c.isActive ? 'outline' : 'secondary'}
                  onClick={() => setToggleTarget(c)}
                >
                  {c.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              ),
            },
          ]}
          rows={query.data?.items ?? []}
          rowKey={(c) => c._id}
        />
        <Pagination
          page={query.data?.meta?.page ?? page}
          totalPages={query.data?.meta?.totalPages ?? 1}
          onPageChange={setPage}
        />

        <ConfirmDialog
          isOpen={Boolean(toggleTarget)}
          onClose={() => setToggleTarget(null)}
          onConfirm={() =>
            toggleTarget &&
            toggleMut.mutate({ id: toggleTarget._id, isActive: !toggleTarget.isActive })
          }
          title={toggleTarget?.isActive ? 'Deactivate Customer?' : 'Activate Customer?'}
          message={
            toggleTarget?.isActive
              ? `Deactivating ${toggleTarget.email} will immediately block login and revoke sessions.`
              : `Allow ${toggleTarget?.email ?? ''} to sign in again?`
          }
          variant={toggleTarget?.isActive ? 'danger' : 'primary'}
          confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        />
      </div>
    </>
  );
}
