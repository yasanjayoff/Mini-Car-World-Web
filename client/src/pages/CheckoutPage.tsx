import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  EmptyState,
  Input,
  PageLayout,
  SectionHeading,
  Textarea,
} from '@/components';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/useToast';
import type { ApiEnvelope } from '@/services/api';
import { fetchAddressesApi } from '@/services/authApi';
import { createOrderApi, fetchServerCartApi } from '@/services/commerceApi';
import type { PaymentMethod } from '@/services/commerceApi';
import { fetchPublicSettings } from '@/services/publicApi';
import { formatLkr } from '@/utils/format';
import { fullNameSchema, internationalPhoneSchema } from '@/utils/validationSchemas';

const checkoutSchema = z.object({
  fullName: fullNameSchema,
  email: z.string().trim().email('Valid email is required'),
  phone: internationalPhoneSchema,
  line1: z.string().trim().min(4, 'Delivery address must be at least 4 characters').max(200),
  city: z.string().trim().min(2, 'City must be at least 2 characters').max(80),
  postalCode: z.string().trim().min(3, 'Enter a valid postal code').max(20),
  orderNotes: z.string().max(500, 'Order notes must be at most 500 characters').optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  const { user } = useAuth();
  const { clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `mcw-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [payhereSubmitData, setPayhereSubmitData] = useState<Record<string, string> | null>(null);
  const payhereFormRef = useRef<HTMLFormElement | null>(null);

  const cartQuery = useQuery({ queryKey: ['cart-view', true], queryFn: fetchServerCartApi });
  const settingsQuery = useQuery({ queryKey: ['public-settings'], queryFn: fetchPublicSettings });
  const addressesQuery = useQuery({ queryKey: ['my-addresses'], queryFn: fetchAddressesApi });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitted, isValid, touchedFields },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      fullName: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      line1: '',
      city: '',
      postalCode: '',
      orderNotes: '',
    },
  });

  useEffect(() => {
    const defaultAddr = addressesQuery.data?.find((a) => a.isDefault) ?? addressesQuery.data?.[0];
    if (defaultAddr) {
      setValue('fullName', defaultAddr.fullName);
      setValue('phone', defaultAddr.phone);
      setValue('line1', defaultAddr.line1);
      setValue('city', defaultAddr.city);
      setValue('postalCode', defaultAddr.postalCode);
    }
  }, [addressesQuery.data, setValue]);

  useEffect(() => {
    if (payhereSubmitData && payhereFormRef.current) {
      payhereFormRef.current.submit();
    }
  }, [payhereSubmitData]);

  const enabledMethods = useMemo(() => {
    const pm = settingsQuery.data?.paymentMethods;
    return {
      cod: pm ? pm.codEnabled : true,
      bank_transfer: pm ? pm.bankTransferEnabled : true,
      payhere: pm ? pm.payhereEnabled : true,
    };
  }, [settingsQuery.data]);

  const orderMutation = useMutation({
    mutationFn: (vals: CheckoutFormValues) =>
      createOrderApi(
        {
          deliveryAddress: {
            fullName: vals.fullName,
            email: vals.email,
            phone: vals.phone,
            line1: vals.line1,
            city: vals.city,
            postalCode: vals.postalCode,
          },
          orderNotes: vals.orderNotes ?? '',
          paymentMethod,
        },
        idempotencyKeyRef.current,
      ),
    onSuccess: ({ order, payherePayload }) => {
      clearCart();
      if (payherePayload && payherePayload.sandboxConfigured === 'true') {
        setPayhereSubmitData(payherePayload);
        return;
      }
      if (payherePayload && payherePayload.sandboxConfigured !== 'true') {
        showToast({
          variant: 'info',
          title: 'Order Created (PayHere Sandbox Unconfigured)',
          description:
            'Merchant credentials are not configured yet. Payment remains Unpaid until verified.',
        });
      } else {
        showToast({
          variant: 'success',
          title: 'Order Placed!',
          description: `Reference: ${order.orderRef}`,
        });
      }
      navigate(`/order-confirmation/${order.orderRef}`, { replace: true });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      showToast({
        variant: 'error',
        title: 'Checkout Error',
        description: err.response?.data?.message || 'Unable to place your order.',
      });
    },
  });

  const lines = cartQuery.data?.items ?? [];
  const summary = cartQuery.data?.summary;

  return (
    <>
      <Helmet>
        <title>Checkout | Mini Car World</title>
      </Helmet>

      <PageLayout>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Cart', to: '/cart' },
            { label: 'Checkout' },
          ]}
        />

        <SectionHeading
          eyebrow="Secure Checkout"
          title="Delivery &amp; Payment"
          subtitle="Stock is verified atomically and totals are calculated on our server."
        />

        {lines.length === 0 && !cartQuery.isLoading ? (
          <EmptyState
            title="No items ready for checkout"
            description="Add miniature cars to your cart before checking out."
            actionLabel="Return to Shop"
            onAction={() => navigate('/shop')}
          />
        ) : (
          <form
            onSubmit={handleSubmit((vals) => orderMutation.mutate(vals))}
            className="grid gap-8 lg:grid-cols-12"
            noValidate
          >
            <div className="space-y-6 lg:col-span-7">
              <Card className="space-y-4">
                <h2 className="font-display text-lg font-bold text-charcoal">Delivery Details</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    required
                    {...register('fullName')}
                    error={errors.fullName?.message}
                    success={Boolean(touchedFields.fullName && !errors.fullName)}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    required
                    {...register('email')}
                    error={errors.email?.message}
                    success={Boolean(touchedFields.email && !errors.email)}
                  />
                  <Input
                    label="Phone Number"
                    required
                    {...register('phone')}
                    error={errors.phone?.message}
                    hint="Use an international format, for example +94 77 123 4567."
                    success={Boolean(touchedFields.phone && !errors.phone)}
                  />
                  <Input
                    label="City"
                    required
                    {...register('city')}
                    error={errors.city?.message}
                    success={Boolean(touchedFields.city && !errors.city)}
                  />
                  <div className="sm:col-span-2">
                    <Input
                      label="Street Address"
                      required
                      {...register('line1')}
                      error={errors.line1?.message}
                      success={Boolean(touchedFields.line1 && !errors.line1)}
                    />
                  </div>
                  <Input
                    label="Postal Code"
                    required
                    {...register('postalCode')}
                    error={errors.postalCode?.message}
                    success={Boolean(touchedFields.postalCode && !errors.postalCode)}
                  />
                </div>
                <Textarea label="Order Notes (Optional)" {...register('orderNotes')} />
              </Card>

              <Card className="space-y-4">
                <h2 className="font-display text-lg font-bold text-charcoal">Payment Method</h2>

                {enabledMethods.cod && (
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-charcoal/15 p-4 hover:bg-lightGrey/60">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-sm font-semibold text-charcoal">Cash on Delivery (COD)</p>
                      <p className="text-xs text-charcoal/70">
                        Pay in cash when your parcel arrives.
                      </p>
                    </div>
                  </label>
                )}

                {enabledMethods.bank_transfer && (
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-charcoal/15 p-4 hover:bg-lightGrey/60">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'bank_transfer'}
                      onChange={() => setPaymentMethod('bank_transfer')}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-charcoal">Bank Transfer</p>
                      <p className="text-xs text-charcoal/70">
                        Transfer the total using your order reference. Order is confirmed after
                        admin verification.
                      </p>
                      {paymentMethod === 'bank_transfer' && settingsQuery.data?.bankDetails && (
                        <div className="mt-3 rounded-lg bg-lightGrey p-3 text-xs text-charcoal">
                          <p>
                            <strong>Bank:</strong> {settingsQuery.data.bankDetails.bankName} (
                            {settingsQuery.data.bankDetails.branch})
                          </p>
                          <p>
                            <strong>Account Name:</strong>{' '}
                            {settingsQuery.data.bankDetails.accountName}
                          </p>
                          <p>
                            <strong>Account No:</strong>{' '}
                            {settingsQuery.data.bankDetails.accountNumber}
                          </p>
                        </div>
                      )}
                    </div>
                  </label>
                )}

                {enabledMethods.payhere && (
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-charcoal/15 p-4 hover:bg-lightGrey/60">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'payhere'}
                      onChange={() => setPaymentMethod('payhere')}
                      className="mt-1"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-charcoal">PayHere Online</p>
                        <Badge variant="cyan">Sandbox Mode</Badge>
                      </div>
                      <p className="text-xs text-charcoal/70">
                        Cards, LankaQR &amp; local wallets. Paid status is set only upon server
                        webhook verification.
                      </p>
                    </div>
                  </label>
                )}
              </Card>
            </div>

            <div className="lg:col-span-5">
              <Card className="sticky top-24 space-y-4">
                <h2 className="font-display text-lg font-bold text-charcoal">Order Summary</h2>
                <ul className="divide-y divide-charcoal/10 text-sm">
                  {lines.map((line) => (
                    <li key={line.productId} className="flex justify-between gap-2 py-2.5">
                      <span className="text-charcoal/85">
                        {line.name} × {line.quantity}
                      </span>
                      <span className="font-semibold">{formatLkr(line.lineTotal)}</span>
                    </li>
                  ))}
                </ul>

                <dl className="space-y-2 border-t border-charcoal/10 pt-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-charcoal/70">Subtotal</dt>
                    <dd className="font-semibold">{formatLkr(summary?.subtotal ?? 0)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-charcoal/70">Delivery Fee</dt>
                    <dd className="font-semibold">
                      {summary?.deliveryFee === 0 ? 'Free' : formatLkr(summary?.deliveryFee ?? 0)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-charcoal/10 pt-3 text-base font-bold">
                    <dt>Total (LKR)</dt>
                    <dd>{formatLkr(summary?.total ?? 0)}</dd>
                  </div>
                </dl>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={orderMutation.isPending}
                  disabled={
                    orderMutation.isPending || (isSubmitted && !isValid) || lines.length === 0
                  }
                >
                  Place Order
                </Button>
                <Link
                  to="/cart"
                  className="block text-center text-xs font-semibold text-charcoal/70 hover:underline"
                >
                  ← Edit Cart
                </Link>
              </Card>
            </div>
          </form>
        )}

        {/* Hidden auto-submitted PayHere sandbox checkout form when configured */}
        {payhereSubmitData && (
          <form
            ref={payhereFormRef}
            method="post"
            action={payhereSubmitData.checkoutUrl}
            className="hidden"
          >
            {Object.entries(payhereSubmitData)
              .filter(([k]) => k !== 'checkoutUrl' && k !== 'sandboxConfigured')
              .map(([k, v]) => (
                <input key={k} type="hidden" name={k} value={v} />
              ))}
          </form>
        )}
      </PageLayout>
    </>
  );
}
