import type { ProductDTO } from '@/types/domain';
import { apiClient } from './api';
import type { ApiEnvelope } from './api';

export interface ServerCartLine {
  productId: string;
  name: string;
  slug: string;
  brandName: string;
  scale: string;
  imageUrl: string;
  stock: number;
  unitPrice: number;
  discountPercent: number;
  finalUnitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface CartSummary {
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  total: number;
  freeDeliveryThresholdLkr: number;
}

export interface ServerCartView {
  items: ServerCartLine[];
  summary: CartSummary;
}

export type OrderStatus =
  'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export type PaymentMethod = 'cod' | 'bank_transfer' | 'payhere';
export type PaymentStatus = 'Unpaid' | 'Pending' | 'Paid' | 'Failed' | 'Refunded';

export interface OrderDTO {
  _id: string;
  orderRef: string;
  items: Array<{
    product: string;
    name: string;
    slug: string;
    image: string;
    scale: string;
    unitPrice: number;
    discountPercent: number;
    finalUnitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  deliveryAddress: {
    fullName: string;
    email: string;
    phone: string;
    line1: string;
    city: string;
    postalCode: string;
  };
  orderNotes: string;
  subtotal: number;
  deliveryFee: number;
  discountTotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  statusHistory: Array<{ status: OrderStatus; note: string; changedAt: string }>;
  createdAt: string;
}

export async function quoteGuestCartApi(
  items: Array<{ productId: string; quantity: number }>,
): Promise<ServerCartView> {
  const res = await apiClient.post<ApiEnvelope<ServerCartView>>('/cart/quote', { items });
  return res.data.data;
}

export async function fetchServerCartApi(): Promise<ServerCartView> {
  const res = await apiClient.get<ApiEnvelope<ServerCartView>>('/cart');
  return res.data.data;
}

export async function addServerCartItemApi(
  productId: string,
  quantity: number,
): Promise<ServerCartView> {
  const res = await apiClient.post<ApiEnvelope<ServerCartView>>('/cart/items', {
    productId,
    quantity,
  });
  return res.data.data;
}

export async function updateServerCartItemApi(
  productId: string,
  quantity: number,
): Promise<ServerCartView> {
  const res = await apiClient.put<ApiEnvelope<ServerCartView>>(`/cart/items/${productId}`, {
    quantity,
  });
  return res.data.data;
}

export async function removeServerCartItemApi(productId: string): Promise<ServerCartView> {
  const res = await apiClient.delete<ApiEnvelope<ServerCartView>>(`/cart/items/${productId}`);
  return res.data.data;
}

export async function mergeGuestCartApi(
  items: Array<{ productId: string; quantity: number }>,
): Promise<ServerCartView> {
  const res = await apiClient.post<ApiEnvelope<ServerCartView>>('/cart/merge', { items });
  return res.data.data;
}

export async function fetchWishlistApi(): Promise<ProductDTO[]> {
  const res = await apiClient.get<ApiEnvelope<ProductDTO[]>>('/wishlist');
  return res.data.data;
}

export async function addWishlistApi(productId: string): Promise<ProductDTO[]> {
  const res = await apiClient.post<ApiEnvelope<ProductDTO[]>>('/wishlist', { productId });
  return res.data.data;
}

export async function removeWishlistApi(productId: string): Promise<ProductDTO[]> {
  const res = await apiClient.delete<ApiEnvelope<ProductDTO[]>>(`/wishlist/${productId}`);
  return res.data.data;
}

export async function createOrderApi(
  payload: {
    deliveryAddress: {
      fullName: string;
      email: string;
      phone: string;
      line1: string;
      city: string;
      postalCode: string;
    };
    orderNotes: string;
    paymentMethod: PaymentMethod;
  },
  idempotencyKey: string,
): Promise<{ order: OrderDTO; payherePayload: Record<string, string> | null }> {
  const res = await apiClient.post<
    ApiEnvelope<{ order: OrderDTO; payherePayload: Record<string, string> | null }>
  >('/orders', payload, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });
  return res.data.data;
}

export async function fetchMyOrdersApi(): Promise<OrderDTO[]> {
  const res = await apiClient.get<ApiEnvelope<OrderDTO[]>>('/orders/my-orders');
  return res.data.data;
}

export async function fetchMyOrderByIdApi(idOrRef: string): Promise<OrderDTO> {
  const res = await apiClient.get<ApiEnvelope<OrderDTO>>(`/orders/${idOrRef}`);
  return res.data.data;
}

export async function submitProductReviewApi(
  slug: string,
  payload: { rating: number; title: string; comment: string },
): Promise<void> {
  await apiClient.post(`/products/${slug}/reviews`, payload);
}
