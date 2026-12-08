import type {
  AdPlacementDTO,
  ArticleDTO,
  BrandDTO,
  CarManufacturerDTO,
  FaqDTO,
  PaginationMeta,
  ProductCategoryDTO,
  ProductDTO,
  RealCarDTO,
} from '@/types/domain';
import { apiClient } from './api';
import type { ApiEnvelope } from './api';
import type { OrderDTO, OrderStatus, PaymentStatus } from './commerceApi';

interface EnvelopeWithMeta<T> extends ApiEnvelope<T> {
  meta?: PaginationMeta;
}

export interface AdminDashboardData {
  kpis: {
    totalSalesLkr: number;
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
  };
  lowStockProducts: Array<{
    _id: string;
    name: string;
    slug: string;
    scale: string;
    stock: number;
    price: number;
  }>;
  recentOrders: Array<OrderDTO & { customer?: { name: string; email: string } }>;
  dailySales: Array<{ date: string; revenue: number; orders: number }>;
}

export interface AdminCustomerDTO {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export interface AdminReviewDTO {
  _id: string;
  rating: number;
  title: string;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  product?: { _id: string; name: string; slug: string };
  user?: { _id: string; name: string; email: string };
  createdAt: string;
}

export interface AdminMessageDTO {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAt: string;
}

export interface AdminSiteSettingsDTO {
  storeName: string;
  contactEmail: string;
  contactPhone: string;
  storeAddress: string;
  paymentMethods: {
    codEnabled: boolean;
    bankTransferEnabled: boolean;
    payhereEnabled: boolean;
  };
  bankDetails: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    branch: string;
  };
  deliveryFeeRules: {
    flatFeeLkr: number;
    freeDeliveryThresholdLkr: number;
  };
  adsensePublisherId: string;
  homepageContent: {
    heroTitle: string;
    heroSubtitle: string;
    whyChooseUs: Array<{ title: string; description: string }>;
    showCustomerReviews: boolean;
  };
}

export async function fetchAdminDashboardApi(days = 14): Promise<AdminDashboardData> {
  const res = await apiClient.get<ApiEnvelope<AdminDashboardData>>('/admin/dashboard', {
    params: { days },
  });
  return res.data.data;
}

export async function adminFetchProductsApi(params: { q?: string; page?: number } = {}) {
  const res = await apiClient.get<EnvelopeWithMeta<ProductDTO[]>>('/admin/products', { params });
  return { items: res.data.data, meta: res.data.meta };
}

export async function adminCreateProductApi(payload: Record<string, unknown>) {
  const res = await apiClient.post<ApiEnvelope<ProductDTO>>('/admin/products', payload);
  return res.data.data;
}

export async function adminUpdateProductApi(id: string, payload: Record<string, unknown>) {
  const res = await apiClient.put<ApiEnvelope<ProductDTO>>(`/admin/products/${id}`, payload);
  return res.data.data;
}

export async function adminDeleteProductApi(id: string) {
  await apiClient.delete(`/admin/products/${id}`);
}

export async function adminUploadImagesApi(files: FileList | File[]) {
  const form = new FormData();
  Array.from(files).forEach((file) => form.append('images', file));
  const res = await apiClient.post<ApiEnvelope<Array<{ url: string; publicId: string }>>>(
    '/admin/upload',
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return res.data.data;
}

export async function adminFetchCategoriesApi() {
  const res = await apiClient.get<ApiEnvelope<ProductCategoryDTO[]>>('/admin/categories');
  return res.data.data;
}

export async function adminCreateCategoryApi(payload: Record<string, unknown>) {
  const res = await apiClient.post<ApiEnvelope<ProductCategoryDTO>>('/admin/categories', payload);
  return res.data.data;
}

export async function adminDeleteCategoryApi(id: string) {
  await apiClient.delete(`/admin/categories/${id}`);
}

export async function adminFetchBrandsApi() {
  const res = await apiClient.get<ApiEnvelope<BrandDTO[]>>('/admin/brands');
  return res.data.data;
}

export async function adminCreateBrandApi(payload: Record<string, unknown>) {
  const res = await apiClient.post<ApiEnvelope<BrandDTO>>('/admin/brands', payload);
  return res.data.data;
}

export async function adminDeleteBrandApi(id: string) {
  await apiClient.delete(`/admin/brands/${id}`);
}

export async function adminFetchManufacturersApi() {
  const res = await apiClient.get<ApiEnvelope<CarManufacturerDTO[]>>('/admin/manufacturers');
  return res.data.data;
}

export async function adminCreateManufacturerApi(payload: Record<string, unknown>) {
  const res = await apiClient.post<ApiEnvelope<CarManufacturerDTO>>(
    '/admin/manufacturers',
    payload,
  );
  return res.data.data;
}

export async function adminDeleteManufacturerApi(id: string) {
  await apiClient.delete(`/admin/manufacturers/${id}`);
}

export async function adminFetchCarsApi(params: { q?: string; page?: number } = {}) {
  const res = await apiClient.get<EnvelopeWithMeta<RealCarDTO[]>>('/admin/cars', { params });
  return { items: res.data.data, meta: res.data.meta };
}

export async function adminCreateCarApi(payload: Record<string, unknown>) {
  const res = await apiClient.post<ApiEnvelope<RealCarDTO>>('/admin/cars', payload);
  return res.data.data;
}

export async function adminUpdateCarApi(id: string, payload: Record<string, unknown>) {
  const res = await apiClient.put<ApiEnvelope<RealCarDTO>>(`/admin/cars/${id}`, payload);
  return res.data.data;
}

export async function adminDeleteCarApi(id: string) {
  await apiClient.delete(`/admin/cars/${id}`);
}

export async function adminFetchOrdersApi(
  params: { q?: string; status?: string; page?: number } = {},
) {
  const res = await apiClient.get<
    EnvelopeWithMeta<Array<OrderDTO & { customer?: { name: string; email: string } }>>
  >('/admin/orders', { params });
  return { items: res.data.data, meta: res.data.meta };
}

export async function adminUpdateOrderApi(
  id: string,
  payload: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus; note?: string },
) {
  const res = await apiClient.put<ApiEnvelope<OrderDTO>>(`/admin/orders/${id}`, payload);
  return res.data.data;
}

export async function adminFetchCustomersApi(params: { q?: string; page?: number } = {}) {
  const res = await apiClient.get<EnvelopeWithMeta<AdminCustomerDTO[]>>('/admin/customers', {
    params,
  });
  return { items: res.data.data, meta: res.data.meta };
}

export async function adminToggleCustomerStatusApi(id: string, isActive: boolean) {
  const res = await apiClient.put<ApiEnvelope<AdminCustomerDTO>>(`/admin/customers/${id}/status`, {
    isActive,
  });
  return res.data.data;
}

export async function adminFetchArticlesApi(params: { page?: number } = {}) {
  const res = await apiClient.get<
    EnvelopeWithMeta<Array<ArticleDTO & { status: 'draft' | 'published' }>>
  >('/admin/articles', { params });
  return { items: res.data.data, meta: res.data.meta };
}

export async function adminFetchArticleCategoriesApi() {
  const res = await apiClient.get<ApiEnvelope<Array<{ _id: string; name: string; slug: string }>>>(
    '/admin/article-categories',
  );
  return res.data.data;
}

export async function adminCreateArticleApi(payload: Record<string, unknown>) {
  const res = await apiClient.post<ApiEnvelope<ArticleDTO>>('/admin/articles', payload);
  return res.data.data;
}

export async function adminUpdateArticleApi(id: string, payload: Record<string, unknown>) {
  const res = await apiClient.put<ApiEnvelope<ArticleDTO>>(`/admin/articles/${id}`, payload);
  return res.data.data;
}

export async function adminDeleteArticleApi(id: string) {
  await apiClient.delete(`/admin/articles/${id}`);
}

export async function adminFetchReviewsApi() {
  const res = await apiClient.get<ApiEnvelope<AdminReviewDTO[]>>('/admin/reviews');
  return res.data.data;
}

export async function adminModerateReviewApi(
  id: string,
  status: 'pending' | 'approved' | 'rejected',
) {
  const res = await apiClient.put<ApiEnvelope<AdminReviewDTO>>(`/admin/reviews/${id}`, { status });
  return res.data.data;
}

export async function adminFetchFaqsApi() {
  const res =
    await apiClient.get<ApiEnvelope<Array<FaqDTO & { sortOrder: number; isPublished: boolean }>>>(
      '/admin/faqs',
    );
  return res.data.data;
}

export async function adminCreateFaqApi(payload: Record<string, unknown>) {
  const res = await apiClient.post<ApiEnvelope<FaqDTO>>('/admin/faqs', payload);
  return res.data.data;
}

export async function adminDeleteFaqApi(id: string) {
  await apiClient.delete(`/admin/faqs/${id}`);
}

export async function adminFetchAdsApi() {
  const res = await apiClient.get<ApiEnvelope<AdPlacementDTO[]>>('/admin/ads');
  return res.data.data;
}

export async function adminUpdateAdApi(
  id: string,
  payload: { adUnitId: string; enabled: boolean; minHeightPx: number },
) {
  const res = await apiClient.put<ApiEnvelope<AdPlacementDTO>>(`/admin/ads/${id}`, payload);
  return res.data.data;
}

export async function adminFetchMessagesApi() {
  const res = await apiClient.get<ApiEnvelope<AdminMessageDTO[]>>('/admin/messages');
  return res.data.data;
}

export async function adminUpdateMessageStatusApi(id: string, status: 'new' | 'read' | 'replied') {
  const res = await apiClient.put<ApiEnvelope<AdminMessageDTO>>(`/admin/messages/${id}`, {
    status,
  });
  return res.data.data;
}

export async function adminFetchSubscribersApi() {
  const res =
    await apiClient.get<ApiEnvelope<Array<{ _id: string; email: string; subscribedAt: string }>>>(
      '/admin/subscribers',
    );
  return res.data.data;
}

export async function adminFetchSettingsApi() {
  const res = await apiClient.get<ApiEnvelope<AdminSiteSettingsDTO>>('/admin/settings');
  return res.data.data;
}

export async function adminUpdateSettingsApi(payload: AdminSiteSettingsDTO) {
  const res = await apiClient.put<ApiEnvelope<AdminSiteSettingsDTO>>('/admin/settings', payload);
  return res.data.data;
}
