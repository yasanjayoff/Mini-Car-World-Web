import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  compareRealCars,
  getArticleBySlug,
  getProductBySlug,
  getPublicSettings,
  getRealCarByManufacturerAndModel,
  getRealCarBySlug,
  listAdPlacements,
  listArticles,
  listBrands,
  listCategories,
  listFaqs,
  listFeaturedReviews,
  listManufacturers,
  listProducts,
  listRealCars,
  submitContactMessage,
  subscribeNewsletter,
} from '../controllers/public.controller.js';
import { validateRequest } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  articleListQuerySchema,
  carListQuerySchema,
  contactMessageSchema,
  newsletterSubscribeSchema,
  productListQuerySchema,
} from '../validators/public.validators.js';

export const publicRouter = Router();

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    message: 'Too many requests, please try again shortly.',
    errors: [],
  },
});

publicRouter.get(
  '/products',
  validateRequest(productListQuerySchema, 'query'),
  asyncHandler(listProducts),
);
publicRouter.get('/products/:slug', asyncHandler(getProductBySlug));
publicRouter.get('/categories', asyncHandler(listCategories));
publicRouter.get('/brands', asyncHandler(listBrands));

publicRouter.get('/manufacturers', asyncHandler(listManufacturers));
publicRouter.get('/cars/compare', asyncHandler(compareRealCars));
publicRouter.get(
  '/cars/by-manufacturer/:manufacturer/:model',
  asyncHandler(getRealCarByManufacturerAndModel),
);
publicRouter.get('/cars', validateRequest(carListQuerySchema, 'query'), asyncHandler(listRealCars));
publicRouter.get('/cars/:slug', asyncHandler(getRealCarBySlug));

publicRouter.get(
  '/articles',
  validateRequest(articleListQuerySchema, 'query'),
  asyncHandler(listArticles),
);
publicRouter.get('/articles/:slug', asyncHandler(getArticleBySlug));

publicRouter.get('/faqs', asyncHandler(listFaqs));
publicRouter.get('/ads', asyncHandler(listAdPlacements));
publicRouter.get('/reviews/featured', asyncHandler(listFeaturedReviews));
publicRouter.get('/settings/public', asyncHandler(getPublicSettings));

publicRouter.post(
  '/newsletter',
  publicFormLimiter,
  validateRequest(newsletterSubscribeSchema, 'body'),
  asyncHandler(subscribeNewsletter),
);
publicRouter.post(
  '/contact',
  publicFormLimiter,
  validateRequest(contactMessageSchema, 'body'),
  asyncHandler(submitContactMessage),
);
