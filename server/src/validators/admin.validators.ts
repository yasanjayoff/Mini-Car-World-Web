import { z } from 'zod';

const specSourceSchema = z.object({
  title: z.string().trim().min(1),
  url: z.string().trim().url(),
  accessedAt: z.string().trim().min(4),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).optional(),
  description: z.string().trim().min(5),
  brand: z.string().min(1),
  category: z.string().min(1),
  vehicleManufacturer: z.string().nullable().optional(),
  modelRepresented: z.string().trim().min(1),
  scale: z.string().trim().min(1),
  price: z.coerce.number().min(0),
  discountPercent: z.coerce.number().min(0).max(95).default(0),
  stock: z.coerce.number().int().min(0),
  condition: z.enum(['New', 'Mint Boxed', 'Pre-Owned', 'Limited Edition']).default('New'),
  material: z.string().trim().default('Die-cast Metal & ABS'),
  colour: z.string().trim().default(''),
  dimensions: z.string().trim().default(''),
  images: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        publicId: z.string().optional(),
        alt: z.string().trim().min(1),
      }),
    )
    .default([]),
  specifications: z.record(z.string()).default({}),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().default(''),
  image: z.string().trim().default(''),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const adminBrandSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).optional(),
  country: z.string().trim().default(''),
  description: z.string().trim().default(''),
  isActive: z.boolean().default(true),
});

export const adminManufacturerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).optional(),
  country: z.string().trim().min(2).max(80),
  foundedYear: z.coerce.number().int().min(1850).max(2030).nullable().optional(),
  description: z.string().trim().default(''),
  isFeatured: z.boolean().default(true),
});

export const adminRealCarSchema = z.object({
  manufacturer: z.string().min(1),
  model: z.string().trim().min(1),
  generation: z.string().trim().min(1),
  slug: z.string().trim().min(2).optional(),
  productionYears: z.object({
    start: z.coerce.number().int().min(1900).max(2035),
    end: z.coerce.number().int().min(1900).max(2035).nullable().default(null),
  }),
  vehicleCategory: z.string().trim().min(2),
  overview: z.string().trim().min(10),
  images: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        publicId: z.string().optional(),
        alt: z.string().trim().min(1),
        caption: z.string().optional(),
      }),
    )
    .default([]),
  keyFeatures: z.array(z.string().trim()).default([]),
  engine: z.object({
    type: z.string().nullable().default(null),
    capacityCc: z.coerce.number().nullable().default(null),
    cylinders: z.coerce.number().int().nullable().default(null),
    maxPowerHp: z.coerce.number().nullable().default(null),
    maxTorqueNm: z.coerce.number().nullable().default(null),
    fuelType: z.string().nullable().default(null),
    sources: z.array(specSourceSchema).default([]),
  }),
  performance: z.object({
    zeroToHundredSec: z.coerce.number().nullable().default(null),
    topSpeedKmh: z.coerce.number().nullable().default(null),
    transmission: z.string().nullable().default(null),
    drivetrain: z.string().nullable().default(null),
    sources: z.array(specSourceSchema).default([]),
  }),
  dimensions: z.object({
    lengthMm: z.coerce.number().nullable().default(null),
    widthMm: z.coerce.number().nullable().default(null),
    heightMm: z.coerce.number().nullable().default(null),
    wheelbaseMm: z.coerce.number().nullable().default(null),
    kerbWeightKg: z.coerce.number().nullable().default(null),
    bootCapacityL: z.coerce.number().nullable().default(null),
    sources: z.array(specSourceSchema).default([]),
  }),
  efficiencyAndOther: z.object({
    fuelConsumptionCombined: z.string().nullable().default(null),
    co2Gkm: z.coerce.number().nullable().default(null),
    safetyNotes: z.string().nullable().default(null),
    interiorHighlights: z.string().nullable().default(null),
    exteriorHighlights: z.string().nullable().default(null),
    infotainment: z.string().nullable().default(null),
    trims: z.array(z.string()).default([]),
    sources: z.array(specSourceSchema).default([]),
  }),
  pros: z.array(z.string()).default([]),
  cons: z.array(z.string()).default([]),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const adminOrderUpdateSchema = z.object({
  orderStatus: z
    .enum(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'])
    .optional(),
  paymentStatus: z.enum(['Unpaid', 'Pending', 'Paid', 'Failed', 'Refunded']).optional(),
  note: z.string().trim().max(300).optional(),
});

export const adminCustomerStatusSchema = z.object({
  isActive: z.boolean(),
});

export const adminArticleSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().min(2).max(200).optional(),
  excerpt: z.string().trim().min(10).max(400),
  contentHtml: z.string().min(10),
  featuredImage: z.string().trim().default(''),
  authorName: z.string().trim().default('Mini Car World Editorial'),
  category: z.string().min(1),
  tags: z.array(z.string().trim().toLowerCase()).default([]),
  seoTitle: z.string().trim().default(''),
  seoDescription: z.string().trim().default(''),
  status: z.enum(['draft', 'published']).default('draft'),
});

export const adminReviewModerationSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
});

export const adminFaqSchema = z.object({
  question: z.string().trim().min(5),
  answer: z.string().trim().min(5),
  category: z.string().trim().default('General'),
  sortOrder: z.coerce.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export const adminAdUpdateSchema = z.object({
  adUnitId: z.string().trim().default(''),
  enabled: z.boolean(),
  minHeightPx: z.coerce.number().int().min(50).max(600),
});

export const adminSettingsSchema = z.object({
  storeName: z.string().trim().min(2),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().min(5),
  storeAddress: z.string().trim().min(3),
  paymentMethods: z.object({
    codEnabled: z.boolean(),
    bankTransferEnabled: z.boolean(),
    payhereEnabled: z.boolean(),
  }),
  bankDetails: z.object({
    bankName: z.string().trim(),
    accountName: z.string().trim(),
    accountNumber: z.string().trim(),
    branch: z.string().trim(),
  }),
  deliveryFeeRules: z.object({
    flatFeeLkr: z.coerce.number().min(0),
    freeDeliveryThresholdLkr: z.coerce.number().min(0),
  }),
  adsensePublisherId: z.string().trim().default(''),
  homepageContent: z.object({
    heroTitle: z.string().trim().min(2),
    heroSubtitle: z.string().trim().min(5),
    whyChooseUs: z.array(z.object({ title: z.string(), description: z.string() })).default([]),
    showCustomerReviews: z.boolean(),
  }),
});
