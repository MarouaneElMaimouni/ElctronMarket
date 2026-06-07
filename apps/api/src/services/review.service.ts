import prisma from '../config/database';
import { NotFoundError, AppError } from '../utils/errors';
import { ReviewData, ReviewStats } from '@electron-marketplace/types';

function toReviewData(review: any): ReviewData {
  return {
    id: review.id,
    productId: review.productId,
    userId: review.userId,
    orderId: review.orderId,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    images: review.images as string[],
    helpfulYes: review.helpfulYes,
    helpfulNo: review.helpfulNo,
    sellerResponse: review.sellerResponse,
    sellerRespondedAt: review.sellerRespondedAt?.toISOString() || null,
    createdAt: review.createdAt.toISOString(),
    user: {
      id: review.user.id,
      firstName: review.user.firstName,
      lastName: review.user.lastName,
      avatarUrl: review.user.avatarUrl,
    },
  };
}

export async function createReview(userId: string, data: any): Promise<ReviewData> {
  const order = await prisma.order.findFirst({
    where: { id: data.orderId, buyerId: userId, status: 'DELIVERED' },
  });
  if (!order) throw new AppError(400, 'Order must be delivered to review');

  const existing = await prisma.review.findUnique({
    where: { userId_productId_orderId: { userId, productId: data.productId, orderId: data.orderId } },
  });
  if (existing) throw new AppError(409, 'Already reviewed this product for this order');

  const review = await prisma.review.create({
    data,
    include: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } },
  });

  await updateProductRating(data.productId);
  return toReviewData(review);
}

export async function getProductReviews(productId: string, pagination: any) {
  const where = { productId, moderationStatus: 'APPROVED' };
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      include: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } },
      orderBy: { [pagination.sort || 'createdAt']: pagination.order || 'desc' },
      skip: pagination.skip || 0,
      take: pagination.limit || 20,
    }),
    prisma.review.count({ where }),
  ]);

  return {
    data: reviews.map(toReviewData),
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

export async function getReviewStats(productId: string): Promise<ReviewStats> {
  const aggregation = await prisma.review.aggregate({
    where: { productId, moderationStatus: 'APPROVED' },
    _avg: { rating: true },
    _count: { id: true },
  });

  const distribution = await prisma.review.groupBy({
    by: ['rating'],
    where: { productId, moderationStatus: 'APPROVED' },
    _count: { id: true },
  });

  const dist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  distribution.forEach((d) => { dist[d.rating] = d._count.id; });

  return {
    averageRating: aggregation._avg.rating || 0,
    totalReviews: aggregation._count.id,
    distribution: dist,
  };
}

export async function voteReview(reviewId: string, userId: string, helpful: boolean): Promise<void> {
  const existing = await prisma.reviewVote.findUnique({
    where: { reviewId_userId: { reviewId, userId } },
  });

  if (existing) {
    if (existing.helpful === helpful) {
      await prisma.reviewVote.delete({ where: { id: existing.id } });
      await prisma.review.update({
        where: { id: reviewId },
        data: { [helpful ? 'helpfulYes' : 'helpfulNo']: { decrement: 1 } },
      });
    } else {
      await prisma.reviewVote.update({
        where: { id: existing.id },
        data: { helpful },
      });
      await prisma.review.update({
        where: { id: reviewId },
        data: {
          [helpful ? 'helpfulYes' : 'helpfulNo']: { increment: 1 },
          [!helpful ? 'helpfulYes' : 'helpfulNo']: { decrement: 1 },
        },
      });
    }
  } else {
    await prisma.reviewVote.create({ data: { reviewId, userId, helpful } });
    await prisma.review.update({
      where: { id: reviewId },
      data: { [helpful ? 'helpfulYes' : 'helpfulNo']: { increment: 1 } },
    });
  }
}

export async function moderateReview(reviewId: string, status: string, moderatorNote?: string): Promise<ReviewData> {
  const review = await prisma.review.update({
    where: { id: reviewId },
    data: { moderationStatus: status as any, moderatorNote },
    include: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } },
  });

  if (status === 'REJECTED' || status === 'APPROVED') {
    await updateProductRating(review.productId);
  }

  return toReviewData(review);
}

export async function sellerRespond(reviewId: string, sellerId: string, response: string): Promise<ReviewData> {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: { product: true },
  });
  if (!review) throw new NotFoundError('Review');
  if (review.product.sellerId !== sellerId) throw new AppError(403, 'Not your product');

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: { sellerResponse: response, sellerRespondedAt: new Date() },
    include: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } },
  });

  return toReviewData(updated);
}

async function updateProductRating(productId: string): Promise<void> {
  const aggregation = await prisma.review.aggregate({
    where: { productId, moderationStatus: 'APPROVED' },
    _avg: { rating: true },
    _count: { id: true },
  });

  await prisma.product.update({
    where: { id: productId },
    data: {
      averageRating: aggregation._avg.rating,
      totalReviews: aggregation._count.id,
    },
  });
}

export async function listReviewsForModeration(pagination: any) {
  const where = { moderationStatus: 'PENDING' };
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      include: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } },
      orderBy: { createdAt: 'asc' },
      skip: pagination.skip || 0,
      take: pagination.limit || 20,
    }),
    prisma.review.count({ where }),
  ]);

  return {
    data: reviews.map(toReviewData),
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
