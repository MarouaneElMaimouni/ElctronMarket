import { z } from 'zod';

export const createReviewSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  orderId: z.string().uuid('Invalid order ID'),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(200).optional(),
  comment: z.string().min(10).max(5000),
  images: z.array(z.string().url()).max(5).optional(),
});

export const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  title: z.string().max(200).optional(),
  comment: z.string().min(10).max(5000).optional(),
  images: z.array(z.string().url()).max(5).optional(),
});

export const reviewVoteSchema = z.object({
  helpful: z.boolean(),
});

export const moderateReviewSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  moderatorNote: z.string().max(500).optional(),
});

export const sellerResponseSchema = z.object({
  response: z.string().min(1).max(2000),
});
