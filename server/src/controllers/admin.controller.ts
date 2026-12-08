import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import {
  AdPlacement,
  Article,
  ArticleCategory,
  AuditLog,
  Brand,
  CarManufacturer,
  ContactMessage,
  FAQ,
  NewsletterSubscriber,
  Order,
  Product,
  ProductCategory,
  RealCar,
  Review,
  SiteSettings,
  User,
} from '../models/index.js';
import type { OrderStatus, PaymentStatus } from '../models/Order.js';
import { hasValidImageMagicBytes } from '../middleware/upload.js';
import { uploadImageBufferToCloudinary } from '../services/cloudinary.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { sanitizeRichHtml } from '../utils/htmlSanitizer.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { slugify } from '../utils/slugify.js';

async function recordAudit(
  req: Request,
  action: string,
  resourceType: string,
  resourceId: string,
  details: Record<string, unknown> = {},
): Promise<void> {
  await AuditLog.create({
    actor: req.user!.id,
    action,
    resourceType,
    resourceId,
    details,
    ip: req.ip || '',
  });
}

export async function getAdminDashboard(req: Request, res: Response): Promise<void> {
  const days = Math.min(Math.max(Number(req.query.days) || 14, 1), 90);
  const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [
    totalOrders,
    totalProducts,
    totalCustomers,
    salesSummary,
    lowStockProducts,
    recentOrders,
    dailySales,
  ] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
    ]),
    Product.find({ stock: { $lte: 5 }, isActive: true })
      .select('name slug scale stock price')
      .sort({ stock: 1 })
      .limit(10)
      .lean(),
    Order.find().populate('customer', 'name email').sort({ createdAt: -1 }).limit(8).lean(),
    Order.aggregate([
      { $match: { createdAt: { $gte: sinceDate }, orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  sendSuccess(
    res,
    {
      kpis: {
        totalSalesLkr: salesSummary[0]?.totalRevenue ?? 0,
        totalOrders,
        totalProducts,
        totalCustomers,
      },
      lowStockProducts,
      recentOrders,
      dailySales: dailySales.map((d) => ({
        date: d._id as string,
        revenue: d.revenue as number,
        orders: d.orders as number,
      })),
    },
    'Admin dashboard loaded',
  );
}

// Products CRUD
export async function adminListProducts(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 15, 50);
  const q = String(req.query.q ?? '').trim();
  const filter = q ? { name: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') } : {};

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('brand', 'name slug')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);
  sendSuccess(res, items, 'Products fetched', 200, buildPaginationMeta(page, limit, total));
}

export async function adminCreateProduct(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;
  const slug = String(body.slug || slugify(String(body.name)));
  const created = await Product.create({ ...body, slug });
  await recordAudit(req, 'CREATE', 'Product', created._id.toString(), { name: created.name });
  sendSuccess(res, created, 'Product created', 201);
}

export async function adminUpdateProduct(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;
  const updated = await Product.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!updated) throw new ApiError(404, 'Product not found');
  await recordAudit(req, 'UPDATE', 'Product', updated._id.toString(), { name: updated.name });
  sendSuccess(res, updated, 'Product updated');
}

export async function adminDeleteProduct(req: Request, res: Response): Promise<void> {
  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Product not found');
  await recordAudit(req, 'DELETE', 'Product', deleted._id.toString(), { name: deleted.name });
  sendSuccess(res, { deleted: true }, 'Product deleted');
}

// Categories CRUD
export async function adminListCategories(_req: Request, res: Response): Promise<void> {
  const items = await ProductCategory.find().sort({ sortOrder: 1, name: 1 }).lean();
  sendSuccess(res, items, 'Categories fetched');
}

export async function adminCreateCategory(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;
  const slug = String(body.slug || slugify(String(body.name)));
  const created = await ProductCategory.create({ ...body, slug });
  await recordAudit(req, 'CREATE', 'ProductCategory', created._id.toString(), {
    name: created.name,
  });
  sendSuccess(res, created, 'Category created', 201);
}

export async function adminUpdateCategory(req: Request, res: Response): Promise<void> {
  const updated = await ProductCategory.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!updated) throw new ApiError(404, 'Category not found');
  sendSuccess(res, updated, 'Category updated');
}

export async function adminDeleteCategory(req: Request, res: Response): Promise<void> {
  const deleted = await ProductCategory.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Category not found');
  sendSuccess(res, { deleted: true }, 'Category deleted');
}

// Brands CRUD
export async function adminListBrands(_req: Request, res: Response): Promise<void> {
  const items = await Brand.find().sort({ name: 1 }).lean();
  sendSuccess(res, items, 'Brands fetched');
}

export async function adminCreateBrand(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;
  const slug = String(body.slug || slugify(String(body.name)));
  const created = await Brand.create({ ...body, slug });
  sendSuccess(res, created, 'Brand created', 201);
}

export async function adminUpdateBrand(req: Request, res: Response): Promise<void> {
  const updated = await Brand.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!updated) throw new ApiError(404, 'Brand not found');
  sendSuccess(res, updated, 'Brand updated');
}

export async function adminDeleteBrand(req: Request, res: Response): Promise<void> {
  const deleted = await Brand.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Brand not found');
  sendSuccess(res, { deleted: true }, 'Brand deleted');
}

// Manufacturers CRUD
export async function adminListManufacturers(_req: Request, res: Response): Promise<void> {
  const items = await CarManufacturer.find().sort({ name: 1 }).lean();
  sendSuccess(res, items, 'Manufacturers fetched');
}

export async function adminCreateManufacturer(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;
  const slug = String(body.slug || slugify(String(body.name)));
  const created = await CarManufacturer.create({ ...body, slug });
  sendSuccess(res, created, 'Manufacturer created', 201);
}

export async function adminUpdateManufacturer(req: Request, res: Response): Promise<void> {
  const updated = await CarManufacturer.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!updated) throw new ApiError(404, 'Manufacturer not found');
  sendSuccess(res, updated, 'Manufacturer updated');
}

export async function adminDeleteManufacturer(req: Request, res: Response): Promise<void> {
  const deleted = await CarManufacturer.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Manufacturer not found');
  sendSuccess(res, { deleted: true }, 'Manufacturer deleted');
}

// Real Cars CRUD
export async function adminListCars(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 15, 50);
  const q = String(req.query.q ?? '').trim();
  const filter = q ? { model: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') } : {};

  const [items, total] = await Promise.all([
    RealCar.find(filter)
      .populate('manufacturer', 'name slug')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    RealCar.countDocuments(filter),
  ]);
  sendSuccess(res, items, 'Real cars fetched', 200, buildPaginationMeta(page, limit, total));
}

export async function adminCreateCar(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;
  const slug = String(body.slug || slugify(`${String(body.model)}-${String(body.generation)}`));
  const created = await RealCar.create({ ...body, slug, lastUpdated: new Date() });
  await recordAudit(req, 'CREATE', 'RealCar', created._id.toString(), { slug: created.slug });
  sendSuccess(res, created, 'Real car created', 201);
}

export async function adminUpdateCar(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;
  const updated = await RealCar.findByIdAndUpdate(
    req.params.id,
    { ...body, lastUpdated: new Date() },
    { new: true, runValidators: true },
  );
  if (!updated) throw new ApiError(404, 'Real car not found');
  await recordAudit(req, 'UPDATE', 'RealCar', updated._id.toString(), { slug: updated.slug });
  sendSuccess(res, updated, 'Real car updated');
}

export async function adminDeleteCar(req: Request, res: Response): Promise<void> {
  const deleted = await RealCar.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Real car not found');
  await recordAudit(req, 'DELETE', 'RealCar', deleted._id.toString(), { slug: deleted.slug });
  sendSuccess(res, { deleted: true }, 'Real car deleted');
}

// Orders Management
export async function adminListOrders(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 15, 50);
  const filter: Record<string, unknown> = {};
  if (typeof req.query.status === 'string' && req.query.status) {
    filter.orderStatus = req.query.status;
  }
  if (typeof req.query.q === 'string' && req.query.q.trim()) {
    filter.orderRef = new RegExp(req.query.q.trim(), 'i');
  }

  const [items, total] = await Promise.all([
    Order.find(filter)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);
  sendSuccess(res, items, 'Orders fetched', 200, buildPaginationMeta(page, limit, total));
}

export async function adminUpdateOrder(req: Request, res: Response): Promise<void> {
  const { orderStatus, paymentStatus, note } = req.body as {
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
    note?: string;
  };

  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  if (orderStatus && orderStatus !== order.orderStatus) {
    order.orderStatus = orderStatus;
    order.statusHistory.push({
      status: orderStatus,
      note: note || `Updated by admin to ${orderStatus}`,
      updatedBy: new mongoose.Types.ObjectId(req.user!.id),
      changedAt: new Date(),
    });
  }

  if (paymentStatus && paymentStatus !== order.paymentStatus) {
    order.paymentStatus = paymentStatus;
  }

  // Restore product stock once if transitioning to Cancelled
  if (orderStatus === 'Cancelled' && !order.stockRestored) {
    order.stockRestored = true;
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity, soldCount: -item.quantity } },
      );
    }
  }

  await order.save();
  await recordAudit(req, 'UPDATE', 'Order', order._id.toString(), {
    orderRef: order.orderRef,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
  });
  sendSuccess(res, order, 'Order updated');
}

// Customers Management
export async function adminListCustomers(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 15, 50);
  const q = String(req.query.q ?? '').trim();
  const filter: Record<string, unknown> = { role: 'customer' };
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .select('name email phone role isActive createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);
  sendSuccess(res, items, 'Customers fetched', 200, buildPaginationMeta(page, limit, total));
}

export async function adminUpdateCustomerStatus(req: Request, res: Response): Promise<void> {
  const { isActive } = req.body as { isActive: boolean };
  const user = await User.findByIdAndUpdate(
    req.params.id,
    {
      $set: { isActive, ...(isActive ? {} : { refreshTokenHash: null }) },
      ...(isActive ? {} : { $inc: { tokenVersion: 1 } }),
    },
    { new: true },
  )
    .select('name email phone role isActive')
    .lean();

  if (!user) throw new ApiError(404, 'Customer not found');
  await recordAudit(req, 'UPDATE_STATUS', 'User', user._id.toString(), { isActive });
  sendSuccess(res, user, `Customer ${isActive ? 'activated' : 'deactivated'}`);
}

// Articles CRUD
export async function adminListArticles(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 15, 50);
  const [items, total] = await Promise.all([
    Article.find()
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Article.countDocuments(),
  ]);
  sendSuccess(res, items, 'Articles fetched', 200, buildPaginationMeta(page, limit, total));
}

export async function adminListArticleCategories(_req: Request, res: Response): Promise<void> {
  const cats = await ArticleCategory.find().sort({ name: 1 }).lean();
  sendSuccess(res, cats, 'Article categories fetched');
}

export async function adminCreateArticle(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;
  const slug = String(body.slug || slugify(String(body.title)));
  const contentHtml = sanitizeRichHtml(String(body.contentHtml));
  const publishedAt = body.status === 'published' ? new Date() : null;

  const created = await Article.create({ ...body, slug, contentHtml, publishedAt });
  await recordAudit(req, 'CREATE', 'Article', created._id.toString(), { title: created.title });
  sendSuccess(res, created, 'Article created', 201);
}

export async function adminUpdateArticle(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;
  const existing = await Article.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Article not found');

  const contentHtml = sanitizeRichHtml(String(body.contentHtml ?? existing.contentHtml));
  const nextStatus = String(body.status ?? existing.status);
  const publishedAt =
    nextStatus === 'published' && !existing.publishedAt ? new Date() : existing.publishedAt;

  Object.assign(existing, body, { contentHtml, publishedAt });
  await existing.save();
  await recordAudit(req, 'UPDATE', 'Article', existing._id.toString(), { status: existing.status });
  sendSuccess(res, existing, 'Article updated');
}

export async function adminDeleteArticle(req: Request, res: Response): Promise<void> {
  const deleted = await Article.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Article not found');
  sendSuccess(res, { deleted: true }, 'Article deleted');
}

// Reviews moderation
export async function adminListReviews(_req: Request, res: Response): Promise<void> {
  const reviews = await Review.find()
    .populate('product', 'name slug')
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .lean();
  sendSuccess(res, reviews, 'Reviews fetched');
}

export async function adminModerateReview(req: Request, res: Response): Promise<void> {
  const { status } = req.body as { status: 'pending' | 'approved' | 'rejected' };
  const review = await Review.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!review) throw new ApiError(404, 'Review not found');

  // Recalculate product rating summary from approved reviews
  const stats = await Review.aggregate([
    { $match: { product: review.product, status: 'approved' } },
    {
      $group: {
        _id: '$product',
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  await Product.findByIdAndUpdate(review.product, {
    ratingAverage: stats[0]?.avg ? Number(stats[0].avg.toFixed(2)) : 0,
    ratingCount: stats[0]?.count ?? 0,
  });

  await recordAudit(req, 'MODERATE', 'Review', review._id.toString(), { status });
  sendSuccess(res, review, 'Review updated');
}

// FAQs, Ads, Messages, Subscribers, Settings, AuditLogs
export async function adminListFaqs(_req: Request, res: Response): Promise<void> {
  sendSuccess(res, await FAQ.find().sort({ sortOrder: 1 }).lean(), 'FAQs fetched');
}

export async function adminCreateFaq(req: Request, res: Response): Promise<void> {
  const created = await FAQ.create(req.body);
  sendSuccess(res, created, 'FAQ created', 201);
}

export async function adminUpdateFaq(req: Request, res: Response): Promise<void> {
  const updated = await FAQ.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!updated) throw new ApiError(404, 'FAQ not found');
  sendSuccess(res, updated, 'FAQ updated');
}

export async function adminDeleteFaq(req: Request, res: Response): Promise<void> {
  const deleted = await FAQ.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'FAQ not found');
  sendSuccess(res, { deleted: true }, 'FAQ deleted');
}

export async function adminListAds(_req: Request, res: Response): Promise<void> {
  sendSuccess(
    res,
    await AdPlacement.find().sort({ pageType: 1, slotKey: 1 }).lean(),
    'Ads fetched',
  );
}

export async function adminUpdateAd(req: Request, res: Response): Promise<void> {
  const updated = await AdPlacement.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!updated) throw new ApiError(404, 'Ad placement not found');
  await recordAudit(req, 'UPDATE', 'AdPlacement', updated._id.toString(), {
    slotKey: updated.slotKey,
    enabled: updated.enabled,
  });
  sendSuccess(res, updated, 'Ad placement updated');
}

export async function adminListMessages(_req: Request, res: Response): Promise<void> {
  sendSuccess(res, await ContactMessage.find().sort({ createdAt: -1 }).lean(), 'Messages fetched');
}

export async function adminUpdateMessageStatus(req: Request, res: Response): Promise<void> {
  const status = String((req.body as { status?: string }).status ?? 'read');
  if (!['new', 'read', 'replied'].includes(status)) {
    throw new ApiError(400, 'Invalid message status');
  }
  const updated = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!updated) throw new ApiError(404, 'Message not found');
  sendSuccess(res, updated, 'Message status updated');
}

export async function adminListSubscribers(_req: Request, res: Response): Promise<void> {
  sendSuccess(
    res,
    await NewsletterSubscriber.find().sort({ subscribedAt: -1 }).lean(),
    'Subscribers fetched',
  );
}

export async function adminGetSettings(_req: Request, res: Response): Promise<void> {
  const settings = await SiteSettings.findOne({ key: 'default' }).lean();
  sendSuccess(res, settings, 'Settings fetched');
}

export async function adminUpdateSettings(req: Request, res: Response): Promise<void> {
  const updated = await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    { ...req.body, key: 'default' },
    { upsert: true, new: true, runValidators: true },
  );
  await recordAudit(req, 'UPDATE', 'SiteSettings', updated._id.toString(), {});
  sendSuccess(res, updated, 'Settings saved');
}

export async function adminUploadImages(req: Request, res: Response): Promise<void> {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length === 0) {
    throw new ApiError(400, 'Please attach at least one image file');
  }

  for (const file of files) {
    if (!hasValidImageMagicBytes(file.buffer)) {
      throw new ApiError(400, `File ${file.originalname} is not a valid JPEG, PNG, or WebP image`);
    }
  }

  const uploaded = await Promise.all(
    files.map((f) => uploadImageBufferToCloudinary(f.buffer, 'mini-car-world/uploads')),
  );
  await recordAudit(req, 'UPLOAD', 'Media', String(uploaded.length), {});
  sendSuccess(res, uploaded, 'Images uploaded successfully', 201);
}

export async function adminListAuditLogs(_req: Request, res: Response): Promise<void> {
  const logs = await AuditLog.find()
    .populate('actor', 'name email')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  sendSuccess(res, logs, 'Audit logs fetched');
}
