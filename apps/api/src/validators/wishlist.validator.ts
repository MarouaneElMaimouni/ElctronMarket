import { z } from 'zod';

export const createWishlistSchema = z.object({
  name: z.string().min(1).max(100).default('Ma liste'),
  isPublic: z.boolean().default(false),
});

export const updateWishlistSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isPublic: z.boolean().optional(),
});

export const addToWishlistSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  wishlistId: z.string().uuid().optional(),
});

export const priceAlertSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  targetPrice: z.number().positive('Target price must be positive'),
});
