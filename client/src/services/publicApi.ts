import type {
  AdPlacementDTO,
  ApiListResponse,
  ArticleDTO,
  BrandDTO,
  CarManufacturerDTO,
  FaqDTO,
  PaginationMeta,
  ProductCategoryDTO,
  ProductDTO,
  PublicSettingsDTO,
  RealCarDTO,
  ReviewDTO,
} from '@/types/domain';
import type { CarCardItem, ProductCardItem } from '@/types/ui';
import { apiClient } from './api';
import type { ApiEnvelope } from './api';

interface EnvelopeWithMeta<T> extends ApiEnvelope<T> {
  meta?: PaginationMeta;
}

export function mapProductToCard(p: ProductDTO): ProductCardItem {
  return {
    id: p._id,
    name: p.name,
    slug: p.slug,
    brandName: p.brand?.name ?? 'Collector Series',
    scale: p.scale,
    price: p.price,
    discountPercent: p.discountPercent,
    stock: p.stock,
    imageUrl: p.images[0]?.url ?? '/images/placeholders/diecast-studio.svg',
    imageAlt: p.images[0]?.alt ?? p.name,
    condition: p.condition,
  };
}

export function mapCarToCard(c: RealCarDTO): CarCardItem {
  const end = c.productionYears.end ? String(c.productionYears.end) : 'Present';
  return {
    id: c._id,
    manufacturerName: c.manufacturer?.name ?? 'Automaker',
    manufacturerSlug: c.manufacturer?.slug ?? 'cars',
    model: c.model,
    generation: c.generation,
    slug: c.slug,
    productionYearsLabel: `${c.productionYears.start}–${end}`,
    imageUrl: c.images[0]?.url ?? '/images/placeholders/realcar-studio.svg',
    imageAlt: c.images[0]?.alt ?? `${c.model} ${c.generation}`,
    maxPowerHp: c.engine?.maxPowerHp ?? null,
    zeroToHundredSec: c.performance?.zeroToHundredSec ?? null,
    drivetrain: c.performance?.drivetrain ?? null,
  };
}

export interface ProductQueryParams {
  q?: string;
  category?: string;
  brand?: string;
  manufacturer?: string;
  scale?: string;
  condition?: string;
  inStock?: string;
  minPrice?: string;
  maxPrice?: string;
  featured?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function fetchProducts(
  params: ProductQueryParams = {},
): Promise<ApiListResponse<ProductDTO>> {
  const res = await apiClient.get<EnvelopeWithMeta<ProductDTO[]>>('/products', { params });
  return { items: res.data.data, meta: res.data.meta };
}

export async function fetchProductDetail(slug: string): Promise<{
  product: ProductDTO;
  reviews: ReviewDTO[];
  relatedProducts: ProductDTO[];
}> {
  const res = await apiClient.get<
    ApiEnvelope<{ product: ProductDTO; reviews: ReviewDTO[]; relatedProducts: ProductDTO[] }>
  >(`/products/${slug}`);
  return res.data.data;
}

export async function fetchCategories(): Promise<ProductCategoryDTO[]> {
  const res = await apiClient.get<ApiEnvelope<ProductCategoryDTO[]>>('/categories');
  return res.data.data;
}

export async function fetchBrands(): Promise<BrandDTO[]> {
  const res = await apiClient.get<ApiEnvelope<BrandDTO[]>>('/brands');
  return res.data.data;
}

export async function fetchManufacturers(): Promise<CarManufacturerDTO[]> {
  const res = await apiClient.get<ApiEnvelope<CarManufacturerDTO[]>>('/manufacturers');
  return res.data.data;
}

export async function fetchRealCars(
  params: {
    q?: string;
    manufacturer?: string;
    category?: string;
    year?: string;
    featured?: string;
    page?: number;
    limit?: number;
  } = {},
): Promise<ApiListResponse<RealCarDTO>> {
  const res = await apiClient.get<EnvelopeWithMeta<RealCarDTO[]>>('/cars', { params });
  return { items: res.data.data, meta: res.data.meta };
}

export async function fetchRealCarLookup(
  manufacturer: string,
  model: string,
): Promise<{
  car: RealCarDTO;
  similarCars: RealCarDTO[];
  relatedArticles: ArticleDTO[];
  generations: Array<{
    _id: string;
    slug: string;
    generation: string;
    productionYears: { start: number; end: number | null };
  }>;
}> {
  const res = await apiClient.get<
    ApiEnvelope<{
      car: RealCarDTO;
      similarCars: RealCarDTO[];
      relatedArticles: ArticleDTO[];
      generations: Array<{
        _id: string;
        slug: string;
        generation: string;
        productionYears: { start: number; end: number | null };
      }>;
    }>
  >(`/cars/by-manufacturer/${manufacturer}/${model}`);
  return res.data.data;
}

export async function fetchCompareCars(slugs: string[]): Promise<RealCarDTO[]> {
  if (slugs.length === 0) return [];
  const res = await apiClient.get<ApiEnvelope<RealCarDTO[]>>('/cars/compare', {
    params: { cars: slugs.join(',') },
  });
  return res.data.data;
}

export async function fetchArticles(
  params: {
    q?: string;
    category?: string;
    tag?: string;
    page?: number;
    limit?: number;
  } = {},
): Promise<ApiListResponse<ArticleDTO>> {
  const res = await apiClient.get<EnvelopeWithMeta<ArticleDTO[]>>('/articles', { params });
  return { items: res.data.data, meta: res.data.meta };
}

export async function fetchArticleDetail(slug: string): Promise<{
  article: ArticleDTO;
  relatedArticles: ArticleDTO[];
}> {
  const res = await apiClient.get<
    ApiEnvelope<{ article: ArticleDTO; relatedArticles: ArticleDTO[] }>
  >(`/articles/${slug}`);
  return res.data.data;
}

export async function fetchFaqs(): Promise<FaqDTO[]> {
  const res = await apiClient.get<ApiEnvelope<FaqDTO[]>>('/faqs');
  return res.data.data;
}

export async function fetchAdPlacements(pageType?: string): Promise<AdPlacementDTO[]> {
  const res = await apiClient.get<ApiEnvelope<AdPlacementDTO[]>>('/ads', {
    params: pageType ? { pageType } : undefined,
  });
  return res.data.data;
}

export async function fetchFeaturedReviews(): Promise<ReviewDTO[]> {
  const res = await apiClient.get<ApiEnvelope<ReviewDTO[]>>('/reviews/featured');
  return res.data.data;
}

export async function fetchPublicSettings(): Promise<PublicSettingsDTO | null> {
  const res = await apiClient.get<ApiEnvelope<PublicSettingsDTO | null>>('/settings/public');
  return res.data.data;
}

export async function subscribeNewsletter(email: string): Promise<void> {
  await apiClient.post('/newsletter', { email });
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  await apiClient.post('/contact', payload);
}
