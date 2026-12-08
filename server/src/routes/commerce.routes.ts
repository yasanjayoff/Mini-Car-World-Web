import { Router } from 'express';
import {
  addCartItem,
  addWishlistItem,
  createOrder,
  createVerifiedReview,
  getMyCart,
  getMyOrderById,
  getMyWishlist,
  handlePayHereNotify,
  listMyOrders,
  mergeGuestCart,
  quoteGuestCart,
  removeCartItem,
  removeWishlistItem,
  updateCartItem,
} from '../controllers/commerce.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  cartItemUpdateSchema,
  cartItemUpsertSchema,
  cartQuoteSchema,
  createOrderSchema,
  createReviewSchema,
  wishlistToggleSchema,
} from '../validators/commerce.validators.js';

export const commerceRouter = Router();

// Guest cart quote (calculates LKR prices & delivery server-side)
commerceRouter.post('/cart/quote', validateRequest(cartQuoteSchema), asyncHandler(quoteGuestCart));

// Authenticated cart
commerceRouter.get('/cart', requireAuth, asyncHandler(getMyCart));
commerceRouter.post(
  '/cart/items',
  requireAuth,
  validateRequest(cartItemUpsertSchema),
  asyncHandler(addCartItem),
);
commerceRouter.put(
  '/cart/items/:productId',
  requireAuth,
  validateRequest(cartItemUpdateSchema),
  asyncHandler(updateCartItem),
);
commerceRouter.delete('/cart/items/:productId', requireAuth, asyncHandler(removeCartItem));
commerceRouter.post(
  '/cart/merge',
  requireAuth,
  validateRequest(cartQuoteSchema),
  asyncHandler(mergeGuestCart),
);

// Authenticated wishlist
commerceRouter.get('/wishlist', requireAuth, asyncHandler(getMyWishlist));
commerceRouter.post(
  '/wishlist',
  requireAuth,
  validateRequest(wishlistToggleSchema),
  asyncHandler(addWishlistItem),
);
commerceRouter.delete('/wishlist/:productId', requireAuth, asyncHandler(removeWishlistItem));

// Orders & PayHere webhook
commerceRouter.post(
  '/orders',
  requireAuth,
  validateRequest(createOrderSchema),
  asyncHandler(createOrder),
);
commerceRouter.get('/orders/my-orders', requireAuth, asyncHandler(listMyOrders));
commerceRouter.get('/orders/:id', requireAuth, asyncHandler(getMyOrderById));
commerceRouter.post('/payments/payhere/notify', asyncHandler(handlePayHereNotify));

// Verified-purchase product review submission
commerceRouter.post(
  '/products/:slug/reviews',
  requireAuth,
  validateRequest(createReviewSchema),
  asyncHandler(createVerifiedReview),
);
