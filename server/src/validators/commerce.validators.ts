import { z } from 'zod';

export const cartQuoteSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(99),
      }),
    )
    .max(50),
});

export const cartItemUpsertSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const cartItemUpdateSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(99),
});

export const wishlistToggleSchema = z.object({
  productId: z.string().min(1),
});

export const createOrderSchema = z.object({
  deliveryAddress: z.object({
    fullName: z.string().trim().min(2, 'Full name is required').max(100),
    email: z.string().trim().email('Valid email is required'),
    phone: z.string().trim().min(7, 'Phone number is required').max(25),
    line1: z.string().trim().min(4, 'Delivery address is required').max(200),
    city: z.string().trim().min(2, 'City is required').max(80),
    postalCode: z.string().trim().min(3, 'Postal code is required').max(20),
  }),
  orderNotes: z.string().trim().max(500).optional().default(''),
  paymentMethod: z.enum(['cod', 'bank_transfer', 'payhere']),
});

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(3, 'Title is required').max(120),
  comment: z.string().trim().min(10, 'Comment must be at least 10 characters').max(1500),
});
