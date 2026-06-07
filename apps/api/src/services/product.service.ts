import prisma from '../config/database';
import { NotFoundError, AppError } from '../utils/errors';
import { generateUniqueSlug } from '@electron-marketplace/utils';
import { ProductData, ProductFilterParams, CreateProductInput } from '@electron-marketplace/types';

function toProductData(product: any): ProductData {
  return {
    id: product.id,
    sellerId: product.sellerId,
    categoryId: product.categoryId,
    title: product.title,
    slug: product.slug,
    description: product.description,
    shortDescription: product.shortDescription,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
    stock: product.stock,
    sku: product.sku,
    gtin: product.gtin,
    brand: product.brand,
    model: product.model,
    condition: product.condition,
    status: product.status,
    isSponsored: product.isSponsored,
    isBundle: product.isBundle,
    bundleDiscount: product.bundleDiscount ? Number(product.bundleDiscount) : null,
    tags: product.tags,
    totalSold: product.totalSold,
    totalViews: product.totalViews,
    averageRating: product.averageRating ? Number(product.averageRating) : null,
    totalReviews: product.totalReviews,
    images: product.images?.map((img: any) => ({
      id: img.id,
      url: img.url,
      thumbnail: img.thumbnail,
      alt: img.alt,
      isPrimary: img.isPrimary,
      sortOrder: img.sortOrder,
    })) || [],
    variants: product.variants?.map((v: any) => ({
      id: v.id,
      sku: v.sku,
      price: Number(v.price),
      stock: v.stock,
      imageUrl: v.imageUrl,
      attributes: v.attributes as Record<string, string>,
      isActive: v.isActive,
    })) || [],
    category: product.category ? {
      id: product.category.id,
      name: product.category.name,
      slug: product.category.slug,
      description: product.category.description,
      icon: product.category.icon,
      imageUrl: product.category.imageUrl,
      parentId: product.category.parentId,
    } : { id: '', name: '', slug: '', description: null, icon: null, imageUrl: null, parentId: null },
    seller: product.seller ? {
      id: product.seller.id,
      firstName: product.seller.firstName,
      lastName: product.seller.lastName,
      avatarUrl: product.seller.avatarUrl,
    } : { id: '', firstName: null, lastName: null, avatarUrl: null },
    specification: product.specification as Record<string, string>[] || [],
    youtubeUrl: product.youtubeUrl,
    mp4Url: product.mp4Url,
    createdAt: product.createdAt.toISOString(),
  };
}

export async function createProduct(sellerId: string, input: CreateProductInput): Promise<ProductData> {
  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) throw new NotFoundError('Category');

  const existing = await prisma.product.findUnique({ where: { sku: input.sku } });
  if (existing) throw new AppError(409, 'SKU already exists');

  const slug = generateUniqueSlug(input.title);

  const product = await prisma.product.create({
    data: {
      sellerId,
      categoryId: input.categoryId,
      title: input.title,
      slug,
      description: input.description,
      shortDescription: input.shortDescription,
      price: input.price,
      compareAtPrice: input.compareAtPrice,
      costPrice: input.costPrice,
      stock: input.stock,
      sku: input.sku,
      gtin: input.gtin,
      brand: input.brand,
      model: input.model,
      weight: input.weight,
      condition: input.condition,
      tags: input.tags || [],
      specification: input.specification,
      youtubeUrl: input.youtubeUrl,
      variants: input.variants ? {
        create: input.variants.map((v: any) => ({
          sku: v.sku,
          price: v.price,
          stock: v.stock,
          attributes: v.attributes,
          isActive: v.isActive ?? true,
        })),
      } : undefined,
    },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: true,
      category: true,
      seller: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
    },
  });

  return toProductData(product);
}

export async function getProductById(productId: string): Promise<ProductData> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: { where: { isActive: true } },
      category: true,
      seller: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
    },
  });
  if (!product) throw new NotFoundError('Product');
  return toProductData(product);
}

export async function getProductBySlug(slug: string): Promise<ProductData> {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: { where: { isActive: true } },
      category: true,
      seller: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
    },
  });
  if (!product) throw new NotFoundError('Product');
  return toProductData(product);
}

export async function listSellerProducts(sellerId: string, pagination: any) {
  const where = { sellerId };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        category: true,
      },
      orderBy: { [pagination.sort || 'createdAt']: pagination.order || 'desc' },
      skip: pagination.skip || 0,
      take: pagination.limit || 20,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    data: products.map(toProductData),
    meta: {
      total,
      page: pagination.page || 1,
      limit: pagination.limit || 20,
      totalPages: Math.ceil(total / (pagination.limit || 20)),
      hasNextPage: (pagination.page || 1) * (pagination.limit || 20) < total,
      hasPrevPage: (pagination.page || 1) > 1,
    },
  };
}

export async function listProducts(filters: ProductFilterParams, pagination: any) {
  const where: any = {};

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: 'insensitive' } },
      { description: { contains: filters.q, mode: 'insensitive' } },
      { brand: { contains: filters.q, mode: 'insensitive' } },
    ];
  }
  if (filters.categoryId) where.categoryId = filters.categoryId;
  if (filters.categorySlug) where.category = { slug: filters.categorySlug };
  if (filters.brand) where.brand = filters.brand;
  if (filters.condition) where.condition = filters.condition;
  if (filters.minPrice || filters.maxPrice) {
    where.price = {};
    if (filters.minPrice) where.price.gte = filters.minPrice;
    if (filters.maxPrice) where.price.lte = filters.maxPrice;
  }
  if (filters.minRating) where.averageRating = { gte: filters.minRating };
  if (filters.inStock) where.stock = { gt: 0 };
  if (filters.isSponsored) where.isSponsored = true;

  where.status = 'ACTIVE';

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        category: true,
        seller: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      },
      orderBy: { [pagination.sort || 'createdAt']: pagination.order || 'desc' },
      skip: pagination.skip || 0,
      take: pagination.limit || 20,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    data: products.map(toProductData),
    meta: {
      total,
      page: pagination.page || 1,
      limit: pagination.limit || 20,
      totalPages: Math.ceil(total / (pagination.limit || 20)),
      hasNextPage: (pagination.page || 1) * (pagination.limit || 20) < total,
      hasPrevPage: (pagination.page || 1) > 1,
    },
  };
}

export async function updateProduct(productId: string, sellerId: string, input: Partial<CreateProductInput>): Promise<ProductData> {
  const product = await prisma.product.findFirst({
    where: { id: productId, sellerId },
  });
  if (!product) throw new NotFoundError('Product');

  const updated = await prisma.product.update({
    where: { id: productId },
    data: input,
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: true,
      category: true,
      seller: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
    },
  });
  return toProductData(updated);
}

export async function deleteProduct(productId: string, sellerId: string): Promise<void> {
  const product = await prisma.product.findFirst({
    where: { id: productId, sellerId },
  });
  if (!product) throw new NotFoundError('Product');
  await prisma.product.delete({ where: { id: productId } });
}

export async function addProductImage(productId: string, sellerId: string, imageData: any) {
  const product = await prisma.product.findFirst({
    where: { id: productId, sellerId },
  });
  if (!product) throw new NotFoundError('Product');

  const imageCount = await prisma.productImage.count({ where: { productId } });

  return prisma.productImage.create({
    data: {
      productId,
      url: imageData.url,
      thumbnail: imageData.thumbnail,
      alt: imageData.alt,
      width: imageData.width,
      height: imageData.height,
      fileSize: imageData.fileSize,
      isPrimary: imageCount === 0 || imageData.isPrimary,
      sortOrder: imageCount,
    },
  });
}

export async function removeProductImage(productId: string, sellerId: string, imageId: string): Promise<void> {
  const product = await prisma.product.findFirst({
    where: { id: productId, sellerId },
  });
  if (!product) throw new NotFoundError('Product');

  await prisma.productImage.delete({
    where: { id: imageId, productId },
  });
}

export async function incrementView(productId: string, userId?: string, sessionId?: string, ip?: string): Promise<void> {
  await prisma.productView.create({
    data: { productId, userId, sessionId, ip },
  });
  await prisma.product.update({
    where: { id: productId },
    data: { totalViews: { increment: 1 } },
  });
}
