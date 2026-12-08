import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Trash2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { z } from 'zod';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  ProductCard,
  SectionHeading,
  Skeleton,
} from '@/components';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/useToast';
import type { ApiEnvelope } from '@/services/api';
import {
  changePasswordApi,
  createAddressApi,
  deleteAddressApi,
  fetchAddressesApi,
  updateProfileApi,
} from '@/services/authApi';
import { fetchMyOrderByIdApi, fetchMyOrdersApi, fetchWishlistApi } from '@/services/commerceApi';
import { mapProductToCard } from '@/services/publicApi';
import { formatLkr } from '@/utils/format';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  phone: z.string().trim().min(7, 'Phone is required'),
});

const addressFormSchema = z.object({
  label: z.string().trim().min(1).default('Home'),
  fullName: z.string().trim().min(2, 'Recipient name required'),
  phone: z.string().trim().min(7, 'Phone required'),
  line1: z.string().trim().min(4, 'Address line required'),
  city: z.string().trim().min(2, 'City required'),
  postalCode: z.string().trim().min(3, 'Postal code required'),
});

export function AccountProfilePage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const qc = useQueryClient();

  const addressesQuery = useQuery({ queryKey: ['my-addresses'], queryFn: fetchAddressesApi });

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name ?? '', phone: user?.phone ?? '' },
  });

  const addressForm = useForm<z.infer<typeof addressFormSchema>>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: { label: 'Home', fullName: user?.name ?? '', phone: user?.phone ?? '' },
  });

  const profileMutation = useMutation({
    mutationFn: updateProfileApi,
    onSuccess: (updated) => {
      setUser(updated);
      showToast({ variant: 'success', title: 'Profile Updated' });
    },
    onError: () => showToast({ variant: 'error', title: 'Update failed' }),
  });

  const addAddressMutation = useMutation({
    mutationFn: (vals: z.infer<typeof addressFormSchema>) =>
      createAddressApi({ ...vals, isDefault: (addressesQuery.data?.length ?? 0) === 0 }),
    onSuccess: () => {
      addressForm.reset({ label: 'Home' });
      void qc.invalidateQueries({ queryKey: ['my-addresses'] });
      showToast({ variant: 'success', title: 'Address Saved' });
    },
  });

  const deleteAddrMutation = useMutation({
    mutationFn: deleteAddressApi,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['my-addresses'] });
      showToast({ variant: 'info', title: 'Address Removed' });
    },
  });

  return (
    <>
      <Helmet>
        <title>My Profile | Mini Car World</title>
      </Helmet>
      <div className="space-y-8">
        <Card>
          <SectionHeading eyebrow="Account" title="My Profile" />
          <form
            onSubmit={profileForm.handleSubmit((vals) => profileMutation.mutate(vals))}
            className="grid gap-4 sm:grid-cols-2"
          >
            <Input
              label="Full Name"
              required
              {...profileForm.register('name')}
              error={profileForm.formState.errors.name?.message}
            />
            <Input
              label="Phone Number"
              required
              {...profileForm.register('phone')}
              error={profileForm.formState.errors.phone?.message}
            />
            <div className="sm:col-span-2">
              <Input label="Email Address" value={user?.email ?? ''} disabled />
            </div>
            <div>
              <Button type="submit" variant="primary" isLoading={profileMutation.isPending}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>

        <Card className="space-y-6">
          <SectionHeading eyebrow="Delivery" title="Saved Addresses" />
          {addressesQuery.data && addressesQuery.data.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {addressesQuery.data.map((addr) => (
                <div key={addr._id} className="rounded-xl border border-charcoal/15 p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <Badge variant={addr.isDefault ? 'pink' : 'neutral'}>{addr.label}</Badge>
                    <button
                      type="button"
                      onClick={() => deleteAddrMutation.mutate(addr._id)}
                      aria-label={`Delete ${addr.label} address`}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 font-semibold text-charcoal">{addr.fullName}</p>
                  <p className="text-xs text-charcoal/70">
                    {addr.line1}, {addr.city} {addr.postalCode}
                  </p>
                  <p className="text-xs text-charcoal/70">{addr.phone}</p>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={addressForm.handleSubmit((vals) => addAddressMutation.mutate(vals))}
            className="grid gap-3 border-t border-charcoal/10 pt-4 sm:grid-cols-2"
          >
            <Input
              label="Address Label"
              {...addressForm.register('label')}
              error={addressForm.formState.errors.label?.message}
            />
            <Input
              label="Recipient Name"
              {...addressForm.register('fullName')}
              error={addressForm.formState.errors.fullName?.message}
            />
            <Input
              label="Phone"
              {...addressForm.register('phone')}
              error={addressForm.formState.errors.phone?.message}
            />
            <Input
              label="City"
              {...addressForm.register('city')}
              error={addressForm.formState.errors.city?.message}
            />
            <Input
              label="Street Address"
              {...addressForm.register('line1')}
              error={addressForm.formState.errors.line1?.message}
            />
            <Input
              label="Postal Code"
              {...addressForm.register('postalCode')}
              error={addressForm.formState.errors.postalCode?.message}
            />
            <div className="sm:col-span-2">
              <Button type="submit" variant="outline" isLoading={addAddressMutation.isPending}>
                Add Saved Address
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}

export function AccountOrdersPage() {
  const ordersQuery = useQuery({ queryKey: ['my-orders'], queryFn: fetchMyOrdersApi });

  return (
    <>
      <Helmet>
        <title>My Orders | Mini Car World</title>
      </Helmet>
      <div className="space-y-4">
        <SectionHeading eyebrow="History" title="My Orders" />
        {ordersQuery.isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : ordersQuery.isError ? (
          <ErrorState
            message="Could not load your orders."
            onRetry={() => void ordersQuery.refetch()}
          />
        ) : !ordersQuery.data?.length ? (
          <EmptyState
            title="No orders yet"
            description="Your miniature car orders and status tracking will appear here."
          />
        ) : (
          <div className="space-y-4">
            {ordersQuery.data.map((order) => (
              <Card
                key={order._id}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-display text-base font-bold text-charcoal">{order.orderRef}</p>
                  <p className="text-xs text-charcoal/65">
                    Placed {new Date(order.createdAt).toLocaleDateString()} · {order.items.length}{' '}
                    item(s)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="pink">{order.orderStatus}</Badge>
                    <Badge variant={order.paymentStatus === 'Paid' ? 'success' : 'neutral'}>
                      Payment: {order.paymentStatus}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-display text-base font-bold text-charcoal">
                    {formatLkr(order.total)}
                  </span>
                  <Link
                    to={`/account/orders/${order._id}`}
                    className="inline-flex h-9 items-center rounded-lg border border-charcoal/20 px-3 text-xs font-semibold text-charcoal hover:bg-lightGrey"
                  >
                    View Details
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

const TIMELINE_STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'] as const;

export function AccountOrderDetailPage() {
  const { id = '' } = useParams();
  const query = useQuery({
    queryKey: ['my-order', id],
    queryFn: () => fetchMyOrderByIdApi(id),
    enabled: Boolean(id),
  });

  if (query.isLoading) return <Skeleton className="h-60 w-full" />;
  if (query.isError || !query.data) {
    return <ErrorState title="Order not found" message="We could not locate this order." />;
  }

  const order = query.data;
  const activeIdx = TIMELINE_STEPS.indexOf(order.orderStatus as (typeof TIMELINE_STEPS)[number]);

  return (
    <>
      <Helmet>
        <title>Order {order.orderRef} | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-neonPinkText">
                Order Reference
              </p>
              <h1 className="font-display text-2xl font-extrabold text-charcoal">
                {order.orderRef}
              </h1>
            </div>
            <div className="flex gap-2">
              <Badge variant="pink">{order.orderStatus}</Badge>
              <Badge variant={order.paymentStatus === 'Paid' ? 'success' : 'warning'}>
                {order.paymentStatus}
              </Badge>
            </div>
          </div>

          {order.orderStatus !== 'Cancelled' && (
            <div className="grid grid-cols-5 gap-2 pt-2 text-center text-[11px]">
              {TIMELINE_STEPS.map((step, idx) => {
                const reached = activeIdx >= idx;
                return (
                  <div
                    key={step}
                    className={`rounded-xl border px-2 py-2 font-semibold ${
                      reached
                        ? 'border-neonPinkStrong bg-lightPink text-neonPinkText'
                        : 'border-charcoal/10 bg-lightGrey text-charcoal/50'
                    }`}
                  >
                    {step}
                  </div>
                );
              })}
            </div>
          )}

          <div>
            <h2 className="font-display text-base font-bold text-charcoal">Items</h2>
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
            <div className="mt-3 space-y-1 border-t border-charcoal/10 pt-3 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatLkr(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{order.deliveryFee === 0 ? 'Free' : formatLkr(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>{formatLkr(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-lightGrey p-4 text-xs text-charcoal/80">
            <p className="font-semibold text-charcoal">Delivery Address</p>
            <p>
              {order.deliveryAddress.fullName} · {order.deliveryAddress.phone}
            </p>
            <p>
              {order.deliveryAddress.line1}, {order.deliveryAddress.city}{' '}
              {order.deliveryAddress.postalCode}
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}

export function AccountWishlistPage() {
  const { addItem, toggleWishlist, wishlistIds } = useCart();
  const { showToast } = useToast();
  const wishlistQuery = useQuery({ queryKey: ['my-wishlist'], queryFn: fetchWishlistApi });

  return (
    <>
      <Helmet>
        <title>My Wishlist | Mini Car World</title>
      </Helmet>
      <div>
        <SectionHeading eyebrow="Saved" title="My Wishlist" />
        {wishlistQuery.isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : !wishlistQuery.data?.length ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart icon on any miniature car to save it here."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wishlistQuery.data.map((prod) => {
              const card = mapProductToCard(prod);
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
        )}
      </div>
    </>
  );
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password required'),
    newPassword: z
      .string()
      .min(8, 'Minimum 8 characters')
      .regex(/[A-Z]/, 'Include uppercase')
      .regex(/[a-z]/, 'Include lowercase')
      .regex(/[0-9]/, 'Include number')
      .regex(/[^A-Za-z0-9]/, 'Include symbol'),
    confirmNewPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmNewPassword, {
    message: 'New passwords do not match',
    path: ['confirmNewPassword'],
  });

export function AccountPasswordPage() {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
  });

  const mutation = useMutation({
    mutationFn: changePasswordApi,
    onSuccess: () => {
      reset();
      showToast({ variant: 'success', title: 'Password Updated' });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      showToast({
        variant: 'error',
        title: 'Password Change Failed',
        description: err.response?.data?.message || 'Check your current password.',
      });
    },
  });

  return (
    <>
      <Helmet>
        <title>Change Password | Mini Car World</title>
      </Helmet>
      <Card className="max-w-lg">
        <SectionHeading eyebrow="Security" title="Change Password" />
        <form onSubmit={handleSubmit((vals) => mutation.mutate(vals))} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            required
            {...register('currentPassword')}
            error={errors.currentPassword?.message}
          />
          <Input
            label="New Password"
            type="password"
            required
            {...register('newPassword')}
            error={errors.newPassword?.message}
          />
          <Input
            label="Confirm New Password"
            type="password"
            required
            {...register('confirmNewPassword')}
            error={errors.confirmNewPassword?.message}
          />
          <Button type="submit" variant="primary" isLoading={mutation.isPending}>
            Update Password
          </Button>
        </form>
      </Card>
    </>
  );
}
