import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Trash2 } from 'lucide-react';
import { useEffect } from 'react';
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
import {
  fullNameSchema,
  internationalPhoneSchema,
  strongPasswordSchema,
} from '@/utils/validationSchemas';

const profileSchema = z.object({
  name: fullNameSchema,
  phone: internationalPhoneSchema,
});

const addressFormSchema = z.object({
  label: z.string().trim().min(1, 'Enter an address label').max(40).default('Home'),
  fullName: fullNameSchema,
  phone: internationalPhoneSchema,
  line1: z.string().trim().min(4, 'Address line must be at least 4 characters').max(200),
  city: z.string().trim().min(2, 'City must be at least 2 characters').max(80),
  postalCode: z.string().trim().min(3, 'Enter a valid postal code').max(20),
});

export function AccountProfilePage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const qc = useQueryClient();

  const addressesQuery = useQuery({ queryKey: ['my-addresses'], queryFn: fetchAddressesApi });

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    values: { name: user?.name ?? '', phone: user?.phone ?? '' },
  });

  const addressForm = useForm<z.infer<typeof addressFormSchema>>({
    resolver: zodResolver(addressFormSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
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
            noValidate
            onSubmit={profileForm.handleSubmit((vals) => profileMutation.mutate(vals))}
            className="grid gap-4 sm:grid-cols-2"
          >
            <Input
              label="Full Name"
              required
              {...profileForm.register('name')}
              error={profileForm.formState.errors.name?.message}
              success={Boolean(
                profileForm.formState.touchedFields.name && !profileForm.formState.errors.name,
              )}
            />
            <Input
              label="Phone Number"
              required
              {...profileForm.register('phone')}
              error={profileForm.formState.errors.phone?.message}
              success={Boolean(
                profileForm.formState.touchedFields.phone && !profileForm.formState.errors.phone,
              )}
              hint="Use an international format, for example +94 77 123 4567."
            />
            <div className="sm:col-span-2">
              <Input label="Email Address" value={user?.email ?? ''} disabled />
            </div>
            <div>
              <Button
                type="submit"
                variant="primary"
                isLoading={profileMutation.isPending}
                disabled={
                  profileMutation.isPending ||
                  (profileForm.formState.isSubmitted && !profileForm.formState.isValid)
                }
              >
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
                      className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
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
            noValidate
            onSubmit={addressForm.handleSubmit((vals) => addAddressMutation.mutate(vals))}
            className="grid gap-3 border-t border-charcoal/10 pt-4 sm:grid-cols-2"
          >
            <Input
              label="Address Label"
              {...addressForm.register('label')}
              error={addressForm.formState.errors.label?.message}
              required
            />
            <Input
              label="Recipient Name"
              {...addressForm.register('fullName')}
              error={addressForm.formState.errors.fullName?.message}
              required
            />
            <Input
              label="Phone"
              {...addressForm.register('phone')}
              error={addressForm.formState.errors.phone?.message}
              hint="Use an international format, for example +94 77 123 4567."
              required
            />
            <Input
              label="City"
              {...addressForm.register('city')}
              error={addressForm.formState.errors.city?.message}
              required
            />
            <Input
              label="Street Address"
              {...addressForm.register('line1')}
              error={addressForm.formState.errors.line1?.message}
              required
            />
            <Input
              label="Postal Code"
              {...addressForm.register('postalCode')}
              error={addressForm.formState.errors.postalCode?.message}
              required
            />
            <div className="sm:col-span-2">
              <Button
                type="submit"
                variant="outline"
                isLoading={addAddressMutation.isPending}
                disabled={
                  addAddressMutation.isPending ||
                  (addressForm.formState.isSubmitted && !addressForm.formState.isValid)
                }
              >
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
    newPassword: strongPasswordSchema,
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
    watch,
    trigger,
    formState: { errors, isSubmitted, isValid, touchedFields },
  } = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
  });
  const currentNewPassword = watch('newPassword');

  useEffect(() => {
    if (touchedFields.confirmNewPassword) {
      void trigger('confirmNewPassword');
    }
  }, [currentNewPassword, touchedFields.confirmNewPassword, trigger]);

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
        <form
        noValidate
        onSubmit={handleSubmit((vals) => mutation.mutate(vals))}
        className="space-y-4"
        >
          <Input
            label="Current Password"
            type="password"
            required
            {...register('currentPassword')}
            error={errors.currentPassword?.message}
            success={Boolean(touchedFields.currentPassword && !errors.currentPassword)}
          />
          <Input
            label="New Password"
            type="password"
            required
            {...register('newPassword')}
            error={errors.newPassword?.message}
            hint="At least 8 characters, including uppercase, lowercase, a number, and a special character."
            success={Boolean(touchedFields.newPassword && !errors.newPassword)}
          />
          <Input
            label="Confirm New Password"
            type="password"
            required
            {...register('confirmNewPassword')}
            error={errors.confirmNewPassword?.message}
            success={Boolean(touchedFields.confirmNewPassword && !errors.confirmNewPassword)}
          />
          <Button
            type="submit"
            variant="primary"
            isLoading={mutation.isPending}
            disabled={mutation.isPending || (isSubmitted && !isValid)}
          >
            Update Password
          </Button>
        </form>
      </Card>
    </>
  );
}
