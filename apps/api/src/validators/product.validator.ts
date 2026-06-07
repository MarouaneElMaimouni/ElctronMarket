import { z } from 'zod';
import { ProductCondition } from '@electron-marketplace/types';

export const createProductSchema = z.object({
  categoryId: z.string().uuid('Invalid category ID'),
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(10000),
  shortDescription: z.string().max(300).optional(),
  price: z.number().positive('Price must be positive'),
  compareAtPrice: z.number().positive().optional(),
  costPrice: z.number().positive().optional(),
  stock: z.number().int().min(0).default(0),
  sku: z.string().min(1).max(50),
  gtin: z.string().regex(/^\d{8,14}$/, 'Invalid GTIN').optional(),
  brand: z.string().max(100).optional(),
  model: z.string().max(100).optional(),
  weight: z.number().positive().optional(),
  condition: z.nativeEnum(ProductCondition).default(ProductCondition.NEW),
  tags: z.array(z.string().max(30)).max(20).optional(),
  specification: z.array(z.object({ key: z.string(), value: z.string() })).optional(),
  youtubeUrl: z.string().url().optional(),
  attributes: z.array(z.record(z.string(), z.string())).optional(),
  variants: z
    .array(
      z.object({
        sku: z.string().min(1),
        price: z.number().positive(),
        stock: z.number().int().min(0).default(0),
        attributes: z.record(z.string(), z.string()),
        isActive: z.boolean().default(true),
      }),
    )
    .optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const productFilterSchema = z.object({
  q: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  categorySlug: z.string().optional(),
  brand: z.string().optional(),
  condition: z.nativeEnum(ProductCondition).optional(),
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  inStock: z.coerce.boolean().optional(),
  isSponsored: z.coerce.boolean().optional(),
  tags: z.string().optional(),
  sort: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const bulkProductSchema = z.object({
  products: z.array(createProductSchema).min(1).max(50),
});
