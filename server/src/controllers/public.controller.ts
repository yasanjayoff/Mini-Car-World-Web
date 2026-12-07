import type { Request, Response } from 'express';
import type { SortOrder } from 'mongoose';
import {
  AdPlacement,
  Article,
  ArticleCategory,
  Brand,
  CarManufacturer,
  ContactMessage,
  FAQ,
  NewsletterSubscriber,
  Product,
  ProductCategory,
  RealCar,
  Review,
  SiteSettings,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { stripAllHtml } from '../utils/htmlSanitizer.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PRODUCT_SORT_MAP: Record<string, Record<string, SortOrder>> = {
  newest: { createdAt: -1 },
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
  popular: { soldCount: -1, createdAt: -1 },
  rating: { ratingAverage: -1, ratingCount: -1, createdAt: -1 },
};

export async function listProducts(req: Request, res: Response): Promise<void> {
  const query = (req.validatedQuery ?? req.query) as Record<string, unknown>;
  const { page, limit, skip } = parsePagination(query.page, query.limit, 12, 50);

  const filter: Record<string, unknown> = { isActive: true };

  if (typeof query.q === 'string' && query.q.trim()) {
    const regex = new RegExp(escapeRegex(query.q.trim()), 'i');
    filter.$or = [{ name: regex }, { modelRepresented: regex }, { description: regex }];
  }

  if (typeof query.category === 'string' && query.category.trim()) {
    const cat = await ProductCategory.findOne({
      slug: query.category.trim().toLowerCase(),
      isActive: true,
    })
      .select('_id')
      .lean();
    if (!cat) {
      sendSuccess(res, [], 'Products fetched', 200, buildPaginationMeta(page, limit, 0));
      return;
    }
    filter.category = cat._id;
  }

  if (typeof query.brand === 'string' && query.brand.trim()) {
    const brand = await Brand.findOne({ slug: query.brand.trim().toLowerCase(), isActive: true })
      .select('_id')
      .lean();
    if (!brand) {
      sendSuccess(res, [], 'Products fetched', 200, buildPaginationMeta(page, limit, 0));
      return;
    }
    filter.brand = brand._id;
  }

  if (typeof query.manufacturer === 'string' && query.manufacturer.trim()) {
    const mfg = await CarManufacturer.findOne({ slug: query.manufacturer.trim().toLowerCase() })
      .select('_id')
      .lean();
    if (!mfg) {
      sendSuccess(res, [], 'Products fetched', 200, buildPaginationMeta(page, limit, 0));
      return;
    }
    filter.vehicleManufacturer = mfg._id;
  }

  if (typeof query.scale === 'string' && query.scale.trim()) {
    filter.scale = query.scale.trim();
  }

  if (typeof query.condition === 'string' && query.condition.trim()) {
    filter.condition = query.condition.trim();
  }

  if (query.inStock === 'true') {
    filter.stock = { $gt: 0 };
  } else if (query.inStock === 'false') {
    filter.stock = 0;
  }

  if (query.featured === 'true') {
    filter.featured = true;
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    const priceRange: Record<string, number> = {};
    if (typeof query.minPrice === 'number') priceRange.$gte = query.minPrice;
    if (typeof query.maxPrice === 'number') priceRange.$lte = query.maxPrice;
    filter.price = priceRange;
  }

  const sortKey = typeof query.sort === 'string' ? query.sort : 'newest';
  const sort = PRODUCT_SORT_MAP[sortKey] ?? PRODUCT_SORT_MAP.newest;

  const [items, totalItems] = await Promise.all([
    Product.find(filter)
      .populate('brand', 'name slug')
      .populate('category', 'name slug')
      .populate('vehicleManufacturer', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  sendSuccess(res, items, 'Products fetched', 200, buildPaginationMeta(page, limit, totalItems));
}

export async function getProductBySlug(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug ?? '').toLowerCase();
  const product = await Product.findOne({ slug, isActive: true })
    .populate('brand', 'name slug country')
    .populate('category', 'name slug')
    .populate('vehicleManufacturer', 'name slug')
    .lean();

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const [reviews, relatedProducts] = await Promise.all([
    Review.find({ product: product._id, status: 'approved' })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
    Product.find({
      _id: { $ne: product._id },
      category: product.category,
      isActive: true,
    })
      .populate('brand', 'name slug')
      .populate('category', 'name slug')
      .sort({ featured: -1, soldCount: -1 })
      .limit(4)
      .lean(),
  ]);

  sendSuccess(res, { product, reviews, relatedProducts }, 'Product fetched');
}

export async function listCategories(_req: Request, res: Response): Promise<void> {
  const categories = await ProductCategory.find({ isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  sendSuccess(res, categories, 'Categories fetched');
}

export async function listBrands(_req: Request, res: Response): Promise<void> {
  const brands = await Brand.find({ isActive: true }).sort({ name: 1 }).lean();
  sendSuccess(res, brands, 'Brands fetched');
}

export async function listManufacturers(_req: Request, res: Response): Promise<void> {
  const manufacturers = await CarManufacturer.find().sort({ name: 1 }).lean();
  sendSuccess(res, manufacturers, 'Manufacturers fetched');
}

export async function listRealCars(req: Request, res: Response): Promise<void> {
  const query = (req.validatedQuery ?? req.query) as Record<string, unknown>;
  const { page, limit, skip } = parsePagination(query.page, query.limit, 12, 50);

  const filter: Record<string, unknown> = { isPublished: true };

  if (typeof query.q === 'string' && query.q.trim()) {
    const regex = new RegExp(escapeRegex(query.q.trim()), 'i');
    filter.$or = [{ model: regex }, { generation: regex }, { overview: regex }];
  }

  if (typeof query.manufacturer === 'string' && query.manufacturer.trim()) {
    const mfg = await CarManufacturer.findOne({ slug: query.manufacturer.trim().toLowerCase() })
      .select('_id')
      .lean();
    if (!mfg) {
      sendSuccess(res, [], 'Real cars fetched', 200, buildPaginationMeta(page, limit, 0));
      return;
    }
    filter.manufacturer = mfg._id;
  }

  if (typeof query.category === 'string' && query.category.trim()) {
    filter.vehicleCategory = new RegExp(`^${escapeRegex(query.category.trim())}$`, 'i');
  }

  if (typeof query.year === 'number') {
    filter['productionYears.start'] = { $lte: query.year };
    filter.$and = [
      {
        $or: [{ 'productionYears.end': null }, { 'productionYears.end': { $gte: query.year } }],
      },
    ];
  }

  if (query.featured === 'true') {
    filter.isFeatured = true;
  }

  const [cars, totalItems] = await Promise.all([
    RealCar.find(filter)
      .populate('manufacturer', 'name slug country')
      .sort({ isFeatured: -1, 'productionYears.start': -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    RealCar.countDocuments(filter),
  ]);

  sendSuccess(res, cars, 'Real cars fetched', 200, buildPaginationMeta(page, limit, totalItems));
}

export async function getRealCarBySlug(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug ?? '').toLowerCase();
  const car = await RealCar.findOne({ slug, isPublished: true })
    .populate('manufacturer', 'name slug country foundedYear')
    .lean();

  if (!car) {
    throw new ApiError(404, 'Real car not found');
  }

  const [similarCars, relatedArticles, generations] = await Promise.all([
    RealCar.find({
      _id: { $ne: car._id },
      isPublished: true,
      vehicleCategory: car.vehicleCategory,
    })
      .populate('manufacturer', 'name slug')
      .limit(3)
      .lean(),
    Article.find({
      status: 'published',
      relatedCars: car._id,
    })
      .populate('category', 'name slug')
      .sort({ publishedAt: -1 })
      .limit(3)
      .lean(),
    RealCar.find({
      manufacturer: car.manufacturer,
      model: car.model,
      isPublished: true,
    })
      .select('slug generation productionYears')
      .sort({ 'productionYears.start': -1 })
      .lean(),
  ]);

  sendSuccess(res, { car, similarCars, relatedArticles, generations }, 'Real car fetched');
}

export async function getRealCarByManufacturerAndModel(req: Request, res: Response): Promise<void> {
  const manufacturerSlug = String(req.params.manufacturer ?? '').toLowerCase();
  const modelOrSlug = String(req.params.model ?? '').toLowerCase();

  const mfg = await CarManufacturer.findOne({ slug: manufacturerSlug }).lean();
  if (!mfg) {
    throw new ApiError(404, 'Manufacturer not found');
  }

  let car = await RealCar.findOne({
    manufacturer: mfg._id,
    slug: modelOrSlug,
    isPublished: true,
  })
    .populate('manufacturer', 'name slug country foundedYear')
    .lean();

  if (!car) {
    const normalizedModel = modelOrSlug.replace(/-/g, ' ');
    car = await RealCar.findOne({
      manufacturer: mfg._id,
      model: new RegExp(`^${escapeRegex(normalizedModel)}$`, 'i'),
      isPublished: true,
    })
      .populate('manufacturer', 'name slug country foundedYear')
      .sort({ 'productionYears.start': -1 })
      .lean();
  }

  if (!car) {
    throw new ApiError(404, 'Real car model not found');
  }

  const [similarCars, relatedArticles, generations] = await Promise.all([
    RealCar.find({
      _id: { $ne: car._id },
      isPublished: true,
      vehicleCategory: car.vehicleCategory,
    })
      .populate('manufacturer', 'name slug')
      .limit(3)
      .lean(),
    Article.find({
      status: 'published',
      relatedCars: car._id,
    })
      .populate('category', 'name slug')
      .sort({ publishedAt: -1 })
      .limit(3)
      .lean(),
    RealCar.find({
      manufacturer: mfg._id,
      model: car.model,
      isPublished: true,
    })
      .select('slug generation productionYears')
      .sort({ 'productionYears.start': -1 })
      .lean(),
  ]);

  sendSuccess(res, { car, similarCars, relatedArticles, generations }, 'Real car fetched');
}

export async function compareRealCars(req: Request, res: Response): Promise<void> {
  const rawCars = String(req.query.cars ?? '');
  const slugs = rawCars
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 3);

  if (slugs.length === 0) {
    sendSuccess(res, [], 'No cars selected for comparison');
    return;
  }

  const cars = await RealCar.find({ slug: { $in: slugs }, isPublished: true })
    .populate('manufacturer', 'name slug country')
    .lean();

  const bySlug = new Map(cars.map((c) => [c.slug, c]));
  const ordered = slugs.map((s) => bySlug.get(s)).filter(Boolean);

  sendSuccess(res, ordered, 'Comparison cars fetched');
}

export async function listArticles(req: Request, res: Response): Promise<void> {
  const query = (req.validatedQuery ?? req.query) as Record<string, unknown>;
  const { page, limit, skip } = parsePagination(query.page, query.limit, 9, 30);

  const filter: Record<string, unknown> = { status: 'published' };

  if (typeof query.q === 'string' && query.q.trim()) {
    const regex = new RegExp(escapeRegex(query.q.trim()), 'i');
    filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
  }

  if (typeof query.category === 'string' && query.category.trim()) {
    const cat = await ArticleCategory.findOne({ slug: query.category.trim().toLowerCase() })
      .select('_id')
      .lean();
    if (!cat) {
      sendSuccess(res, [], 'Articles fetched', 200, buildPaginationMeta(page, limit, 0));
      return;
    }
    filter.category = cat._id;
  }

  if (typeof query.tag === 'string' && query.tag.trim()) {
    filter.tags = query.tag.trim().toLowerCase();
  }

  const [articles, totalItems] = await Promise.all([
    Article.find(filter)
      .populate('category', 'name slug')
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Article.countDocuments(filter),
  ]);

  sendSuccess(res, articles, 'Articles fetched', 200, buildPaginationMeta(page, limit, totalItems));
}

export async function getArticleBySlug(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug ?? '').toLowerCase();
  const article = await Article.findOne({ slug, status: 'published' })
    .populate('category', 'name slug')
    .populate('relatedCars', 'model generation slug images')
    .lean();

  if (!article) {
    throw new ApiError(404, 'Article not found');
  }

  const relatedArticles = await Article.find({
    _id: { $ne: article._id },
    status: 'published',
    category: article.category,
  })
    .populate('category', 'name slug')
    .sort({ publishedAt: -1 })
    .limit(3)
    .lean();

  sendSuccess(res, { article, relatedArticles }, 'Article fetched');
}

export async function listFaqs(_req: Request, res: Response): Promise<void> {
  const faqs = await FAQ.find({ isPublished: true }).sort({ sortOrder: 1, createdAt: 1 }).lean();
  sendSuccess(res, faqs, 'FAQs fetched');
}

export async function listAdPlacements(req: Request, res: Response): Promise<void> {
  const filter: Record<string, unknown> = {};
  if (typeof req.query.pageType === 'string' && req.query.pageType.trim()) {
    filter.pageType = req.query.pageType.trim();
  }
  const placements = await AdPlacement.find(filter).lean();
  sendSuccess(res, placements, 'Ad placements fetched');
}

export async function listFeaturedReviews(_req: Request, res: Response): Promise<void> {
  const reviews = await Review.find({ status: 'approved' })
    .populate('user', 'name')
    .populate('product', 'name slug')
    .sort({ rating: -1, createdAt: -1 })
    .limit(6)
    .lean();
  sendSuccess(res, reviews, 'Approved reviews fetched');
}

export async function getPublicSettings(_req: Request, res: Response): Promise<void> {
  const settings = await SiteSettings.findOne({ key: 'default' }).lean();
  if (!settings) {
    sendSuccess(res, null, 'Site settings not yet initialized');
    return;
  }

  sendSuccess(
    res,
    {
      storeName: settings.storeName,
      contactEmail: settings.contactEmail,
      contactPhone: settings.contactPhone,
      storeAddress: settings.storeAddress,
      paymentMethods: settings.paymentMethods,
      bankDetails: settings.paymentMethods.bankTransferEnabled ? settings.bankDetails : null,
      deliveryFeeRules: settings.deliveryFeeRules,
      adsensePublisherId: settings.adsensePublisherId,
      homepageContent: settings.homepageContent,
    },
    'Public settings fetched',
  );
}

export async function subscribeNewsletter(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };
  const normalized = email.toLowerCase();

  await NewsletterSubscriber.findOneAndUpdate(
    { email: normalized },
    { email: normalized, isSubscribed: true, subscribedAt: new Date() },
    { upsert: true, new: true },
  );

  sendSuccess(res, { email: normalized }, 'Subscribed to Mini Car World updates', 201);
}

export async function submitContactMessage(req: Request, res: Response): Promise<void> {
  const { name, email, subject, message } = req.body as {
    name: string;
    email: string;
    subject: string;
    message: string;
  };

  const created = await ContactMessage.create({
    name: stripAllHtml(name),
    email: email.toLowerCase(),
    subject: stripAllHtml(subject),
    message: stripAllHtml(message),
  });

  sendSuccess(res, { id: created._id }, 'Thank you! Your message has been received.', 201);
}
