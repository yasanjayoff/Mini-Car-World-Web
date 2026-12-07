export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiListResponse<T> {
  items: T[];
  meta?: PaginationMeta;
}

export interface ProductCategoryDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

export interface BrandDTO {
  _id: string;
  name: string;
  slug: string;
  country: string;
}

export interface CarManufacturerDTO {
  _id: string;
  name: string;
  slug: string;
  country: string;
  foundedYear: number | null;
  description: string;
  isFeatured: boolean;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  brand: { _id: string; name: string; slug: string; country?: string };
  category: { _id: string; name: string; slug: string };
  vehicleManufacturer?: { _id: string; name: string; slug: string } | null;
  modelRepresented: string;
  scale: string;
  price: number;
  discountPercent: number;
  stock: number;
  condition: string;
  material: string;
  colour: string;
  dimensions: string;
  images: Array<{ url: string; alt: string }>;
  specifications: Record<string, string>;
  featured: boolean;
  ratingAverage: number;
  ratingCount: number;
  soldCount: number;
  createdAt: string;
}

export interface ReviewDTO {
  _id: string;
  rating: number;
  title: string;
  comment: string;
  user: { _id: string; name: string } | null;
  product?: { _id: string; name: string; slug: string };
  createdAt: string;
}

export interface SpecSourceDTO {
  title: string;
  url: string;
  accessedAt: string;
}

export interface RealCarDTO {
  _id: string;
  manufacturer: {
    _id: string;
    name: string;
    slug: string;
    country: string;
    foundedYear?: number | null;
  };
  model: string;
  generation: string;
  slug: string;
  productionYears: { start: number; end: number | null };
  vehicleCategory: string;
  overview: string;
  images: Array<{ url: string; alt: string; caption?: string }>;
  keyFeatures: string[];
  engine: {
    type: string | null;
    capacityCc: number | null;
    cylinders: number | null;
    maxPowerHp: number | null;
    maxTorqueNm: number | null;
    fuelType: string | null;
    sources: SpecSourceDTO[];
  };
  performance: {
    zeroToHundredSec: number | null;
    topSpeedKmh: number | null;
    transmission: string | null;
    drivetrain: string | null;
    sources: SpecSourceDTO[];
  };
  dimensions: {
    lengthMm: number | null;
    widthMm: number | null;
    heightMm: number | null;
    wheelbaseMm: number | null;
    kerbWeightKg: number | null;
    bootCapacityL: number | null;
    sources: SpecSourceDTO[];
  };
  efficiencyAndOther: {
    fuelConsumptionCombined: string | null;
    co2Gkm: number | null;
    safetyNotes: string | null;
    interiorHighlights: string | null;
    exteriorHighlights: string | null;
    infotainment: string | null;
    trims: string[];
    sources: SpecSourceDTO[];
  };
  pros: string[];
  cons: string[];
  priceRange: {
    currency: string;
    min: number;
    max: number;
    note: string;
    sources: SpecSourceDTO[];
  } | null;
  isFeatured: boolean;
  lastUpdated: string;
}

export interface ArticleDTO {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  authorName: string;
  category: { _id: string; name: string; slug: string };
  tags: string[];
  relatedCars?: Array<{ _id: string; model: string; generation: string; slug: string }>;
  seoTitle: string;
  seoDescription: string;
  publishedAt: string | null;
}

export interface FaqDTO {
  _id: string;
  question: string;
  answer: string;
  category: string;
}

export interface AdPlacementDTO {
  _id: string;
  slotKey: string;
  pageType: string;
  label: string;
  adUnitId: string;
  enabled: boolean;
  minHeightPx: number;
}

export interface PublicSettingsDTO {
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
  } | null;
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
