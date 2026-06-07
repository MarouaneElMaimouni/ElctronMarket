import { ProductCondition, ProductStatus } from './common';

export interface ProductData {
  id: string;
  sellerId: string;
  categoryId: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sku: string;
  gtin: string | null;
  brand: string | null;
  model: string | null;
  condition: ProductCondition;
  status: ProductStatus;
  isSponsored: boolean;
  isBundle: boolean;
  bundleDiscount: number | null;
  tags: string[];
  totalSold: number;
  totalViews: number;
  averageRating: number | null;
  totalReviews: number;
  images: ProductImageData[];
  variants: ProductVariantData[];
  category: CategoryData;
  seller: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
  };
  specification: Record<string, string>[];
  youtubeUrl: string | null;
  mp4Url: string | null;
  createdAt: string;
}

export interface ProductImageData {
  id: string;
  url: string;
  thumbnail: string | null;
  alt: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductVariantData {
  id: string;
  sku: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  attributes: Record<string, string>;
  isActive: boolean;
}

export interface CategoryData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  imageUrl: string | null;
  parentId: string | null;
  children?: CategoryData[];
}

export interface CreateProductInput {
  categoryId: string;
  title: string;
  description: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  stock: number;
  sku: string;
  gtin?: string;
  brand?: string;
  model?: string;
  weight?: number;
  condition: ProductCondition;
  tags?: string[];
  specification?: Record<string, string>[];
  youtubeUrl?: string;
  attributes?: Record<string, string>[];
}

export interface ProductFilterParams {
  q?: string;
  categoryId?: string;
  categorySlug?: string;
  brand?: string;
  condition?: ProductCondition;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: string;
  page?: number;
  limit?: number;
  inStock?: boolean;
  isSponsored?: boolean;
  tags?: string[];
  dynamicAttrs?: Record<string, string>;
}
