import { Router } from 'express';
import {
  adminCreateBrand,
  adminCreateCar,
  adminCreateCategory,
  adminCreateFaq,
  adminCreateManufacturer,
  adminCreateProduct,
  adminCreateArticle,
  adminDeleteArticle,
  adminDeleteBrand,
  adminDeleteCar,
  adminDeleteCategory,
  adminDeleteFaq,
  adminDeleteManufacturer,
  adminDeleteProduct,
  adminGetSettings,
  adminListAds,
  adminListArticleCategories,
  adminListArticles,
  adminListAuditLogs,
  adminListBrands,
  adminListCars,
  adminListCategories,
  adminListCustomers,
  adminListFaqs,
  adminListManufacturers,
  adminListMessages,
  adminListOrders,
  adminListProducts,
  adminListReviews,
  adminListSubscribers,
  adminModerateReview,
  adminUpdateAd,
  adminUpdateArticle,
  adminUpdateBrand,
  adminUpdateCar,
  adminUpdateCategory,
  adminUpdateCustomerStatus,
  adminUpdateFaq,
  adminUpdateManufacturer,
  adminUpdateMessageStatus,
  adminUpdateOrder,
  adminUpdateProduct,
  adminUpdateSettings,
  adminUploadImages,
  getAdminDashboard,
} from '../controllers/admin.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { imageUploadMiddleware } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  adminAdUpdateSchema,
  adminArticleSchema,
  adminBrandSchema,
  adminCategorySchema,
  adminCustomerStatusSchema,
  adminFaqSchema,
  adminManufacturerSchema,
  adminOrderUpdateSchema,
  adminProductSchema,
  adminRealCarSchema,
  adminReviewModerationSchema,
  adminSettingsSchema,
} from '../validators/admin.validators.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get('/ping', (_req, res) => {
  res.json({ success: true, data: { ok: true }, message: 'Admin access verified', errors: [] });
});
adminRouter.get('/dashboard', asyncHandler(getAdminDashboard));
adminRouter.get('/audit-logs', asyncHandler(adminListAuditLogs));

// Products
adminRouter.get('/products', asyncHandler(adminListProducts));
adminRouter.post(
  '/products',
  validateRequest(adminProductSchema),
  asyncHandler(adminCreateProduct),
);
adminRouter.put(
  '/products/:id',
  validateRequest(adminProductSchema.partial()),
  asyncHandler(adminUpdateProduct),
);
adminRouter.delete('/products/:id', asyncHandler(adminDeleteProduct));

// Categories
adminRouter.get('/categories', asyncHandler(adminListCategories));
adminRouter.post(
  '/categories',
  validateRequest(adminCategorySchema),
  asyncHandler(adminCreateCategory),
);
adminRouter.put(
  '/categories/:id',
  validateRequest(adminCategorySchema.partial()),
  asyncHandler(adminUpdateCategory),
);
adminRouter.delete('/categories/:id', asyncHandler(adminDeleteCategory));

// Brands
adminRouter.get('/brands', asyncHandler(adminListBrands));
adminRouter.post('/brands', validateRequest(adminBrandSchema), asyncHandler(adminCreateBrand));
adminRouter.put(
  '/brands/:id',
  validateRequest(adminBrandSchema.partial()),
  asyncHandler(adminUpdateBrand),
);
adminRouter.delete('/brands/:id', asyncHandler(adminDeleteBrand));

// Manufacturers & Real Cars
adminRouter.get('/manufacturers', asyncHandler(adminListManufacturers));
adminRouter.post(
  '/manufacturers',
  validateRequest(adminManufacturerSchema),
  asyncHandler(adminCreateManufacturer),
);
adminRouter.put(
  '/manufacturers/:id',
  validateRequest(adminManufacturerSchema.partial()),
  asyncHandler(adminUpdateManufacturer),
);
adminRouter.delete('/manufacturers/:id', asyncHandler(adminDeleteManufacturer));

adminRouter.get('/cars', asyncHandler(adminListCars));
adminRouter.post('/cars', validateRequest(adminRealCarSchema), asyncHandler(adminCreateCar));
adminRouter.put(
  '/cars/:id',
  validateRequest(adminRealCarSchema.partial()),
  asyncHandler(adminUpdateCar),
);
adminRouter.delete('/cars/:id', asyncHandler(adminDeleteCar));

// Orders & Customers
adminRouter.get('/orders', asyncHandler(adminListOrders));
adminRouter.put(
  '/orders/:id',
  validateRequest(adminOrderUpdateSchema),
  asyncHandler(adminUpdateOrder),
);
adminRouter.get('/customers', asyncHandler(adminListCustomers));
adminRouter.put(
  '/customers/:id/status',
  validateRequest(adminCustomerStatusSchema),
  asyncHandler(adminUpdateCustomerStatus),
);

// Content, Articles, Reviews, FAQs, Ads, Messages, Settings
adminRouter.get('/article-categories', asyncHandler(adminListArticleCategories));
adminRouter.get('/articles', asyncHandler(adminListArticles));
adminRouter.post(
  '/articles',
  validateRequest(adminArticleSchema),
  asyncHandler(adminCreateArticle),
);
adminRouter.put(
  '/articles/:id',
  validateRequest(adminArticleSchema.partial()),
  asyncHandler(adminUpdateArticle),
);
adminRouter.delete('/articles/:id', asyncHandler(adminDeleteArticle));

adminRouter.get('/reviews', asyncHandler(adminListReviews));
adminRouter.put(
  '/reviews/:id',
  validateRequest(adminReviewModerationSchema),
  asyncHandler(adminModerateReview),
);

adminRouter.get('/faqs', asyncHandler(adminListFaqs));
adminRouter.post('/faqs', validateRequest(adminFaqSchema), asyncHandler(adminCreateFaq));
adminRouter.put(
  '/faqs/:id',
  validateRequest(adminFaqSchema.partial()),
  asyncHandler(adminUpdateFaq),
);
adminRouter.delete('/faqs/:id', asyncHandler(adminDeleteFaq));

adminRouter.get('/ads', asyncHandler(adminListAds));
adminRouter.put('/ads/:id', validateRequest(adminAdUpdateSchema), asyncHandler(adminUpdateAd));

adminRouter.get('/messages', asyncHandler(adminListMessages));
adminRouter.put('/messages/:id', asyncHandler(adminUpdateMessageStatus));
adminRouter.get('/subscribers', asyncHandler(adminListSubscribers));

adminRouter.get('/settings', asyncHandler(adminGetSettings));
adminRouter.put(
  '/settings',
  validateRequest(adminSettingsSchema),
  asyncHandler(adminUpdateSettings),
);

// Media Upload
adminRouter.post(
  '/upload',
  imageUploadMiddleware.array('images', 6),
  asyncHandler(adminUploadImages),
);
