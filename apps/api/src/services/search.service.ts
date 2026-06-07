import prisma from '../config/database';
import { logger } from '../utils/logger';

let esClient: any = null;

async function getESClient() {
  if (!esClient && process.env.ELASTICSEARCH_URL) {
    try {
      const { Client } = await import('@elastic/elasticsearch');
      esClient = new Client({ node: process.env.ELASTICSEARCH_URL });
      await esClient.ping();
      logger.info('Elasticsearch connected');
    } catch (error) {
      logger.warn('Elasticsearch not available:', error);
    }
  }
  return esClient;
}

export async function indexProduct(productId: string): Promise<void> {
  const client = await getESClient();
  if (!client) return;

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { category: true, images: { where: { isPrimary: true }, take: 1 } },
    });
    if (!product || product.status !== 'ACTIVE') return;

    await client.index({
      index: 'products',
      id: product.id,
      body: {
        title: product.title,
        description: product.description,
        shortDescription: product.shortDescription,
        brand: product.brand,
        model: product.model,
        sku: product.sku,
        category: product.category?.name,
        categoryId: product.categoryId,
        price: Number(product.price),
        condition: product.condition,
        tags: product.tags,
        status: product.status,
        averageRating: product.averageRating ? Number(product.averageRating) : null,
        totalSold: product.totalSold,
        imageUrl: product.images?.[0]?.url || null,
        createdAt: product.createdAt,
      },
    });
  } catch (error) {
    logger.error('Failed to index product:', error);
  }
}

export async function removeProductFromIndex(productId: string): Promise<void> {
  const client = await getESClient();
  if (!client) return;

  try {
    await client.delete({ index: 'products', id: productId });
  } catch {
    // Document may not exist
  }
}

export async function searchProducts(query: string, filters?: any, pagination?: any) {
  const client = await getESClient();
  if (!client) {
    return fallbackSearch(query, filters, pagination);
  }

  const must: any[] = [];
  if (query) {
    must.push({
      multi_match: {
        query,
        fields: ['title^3', 'description', 'brand^2', 'model^2', 'category', 'tags'],
        fuzziness: 'AUTO',
      },
    });
  }

  if (filters?.categoryId) must.push({ term: { categoryId: filters.categoryId } });
  if (filters?.brand) must.push({ term: { brand: filters.brand } });
  if (filters?.condition) must.push({ term: { condition: filters.condition } });
  if (filters?.minPrice || filters?.maxPrice) {
    const range: any = {};
    if (filters.minPrice) range.gte = filters.minPrice;
    if (filters.maxPrice) range.lte = filters.maxPrice;
    must.push({ range: { price: range } });
  }

  try {
    const result = await client.search({
      index: 'products',
      body: {
        query: { bool: { must, filter: [{ term: { status: 'ACTIVE' } }] } },
        sort: [{ [pagination?.sort || 'createdAt']: { order: pagination?.order || 'desc' } }],
        from: pagination?.skip || 0,
        size: pagination?.limit || 20,
      },
    });

    const hits = result.hits.hits;
    return {
      data: hits.map((hit: any) => ({ id: hit._id, ...hit._source })),
      meta: {
        total: result.hits.total.value,
        page: pagination?.page || 1,
        limit: pagination?.limit || 20,
        totalPages: Math.ceil(result.hits.total.value / (pagination?.limit || 20)),
        hasNextPage: (pagination?.page || 1) * (pagination?.limit || 20) < result.hits.total.value,
        hasPrevPage: (pagination?.page || 1) > 1,
      },
    };
  } catch (error) {
    logger.error('ES search failed:', error);
    return fallbackSearch(query, filters, pagination);
  }
}

async function fallbackSearch(query: string, filters?: any, pagination?: any) {
  const where: any = { status: 'ACTIVE' };
  if (query) {
    where.OR = [
      { title: { contains: query, mode: 'insensitive' } },
      { description: { contains: query, mode: 'insensitive' } },
      { brand: { contains: query, mode: 'insensitive' } },
    ];
  }
  if (filters?.categoryId) where.categoryId = filters.categoryId;
  if (filters?.brand) where.brand = filters.brand;
  if (filters?.condition) where.condition = filters.condition;
  if (filters?.minPrice || filters?.maxPrice) {
    where.price = {};
    if (filters.minPrice) where.price.gte = filters.minPrice;
    if (filters.maxPrice) where.price.lte = filters.maxPrice;
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { images: { where: { isPrimary: true }, take: 1 }, category: true },
      orderBy: { [pagination?.sort || 'createdAt']: pagination?.order || 'desc' },
      skip: pagination?.skip || 0,
      take: pagination?.limit || 20,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    data: products,
    meta: {
      total,
      page: pagination?.page || 1,
      limit: pagination?.limit || 20,
      totalPages: Math.ceil(total / (pagination?.limit || 20)),
      hasNextPage: (pagination?.page || 1) * (pagination?.limit || 20) < total,
      hasPrevPage: (pagination?.page || 1) > 1,
    },
  };
}

export async function getAutocompleteSuggestions(query: string, limit: number = 5) {
  const products = await prisma.product.findMany({
    where: {
      status: 'ACTIVE',
      title: { contains: query, mode: 'insensitive' },
    },
    select: { id: true, title: true, slug: true },
    take: limit,
  });

  return products.map((p) => ({ id: p.id, text: p.title, slug: p.slug }));
}

export async function logSearchHistory(userId: string, query: string, filters?: any, resultsCount?: number): Promise<void> {
  await prisma.searchHistory.create({
    data: { userId, query, filters, resultsCount },
  });
}
