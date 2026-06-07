import prisma from '../config/database';
import { NotFoundError, ConflictError, AppError } from '../utils/errors';
import { hashPassword } from '../utils/password';
import { UserProfile, UserStats, UpdateProfileInput } from '@electron-marketplace/types';

function toUserProfile(user: any): UserProfile {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    role: user.role,
    emailVerified: user.emailVerified,
    loyaltyPoints: user.loyaltyPoints,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function getProfile(userId: string): Promise<UserProfile> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError('User');
  return toUserProfile(user);
}

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfile> {
  const user = await prisma.user.update({
    where: { id: userId },
    data: input,
  });
  return toUserProfile(user);
}

export async function getAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
}

export async function createAddress(userId: string, data: any) {
  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }
  return prisma.address.create({
    data: { ...data, userId },
  });
}

export async function updateAddress(userId: string, addressId: string, data: any) {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });
  if (!address) throw new NotFoundError('Address');

  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  return prisma.address.update({
    where: { id: addressId },
    data,
  });
}

export async function deleteAddress(userId: string, addressId: string): Promise<void> {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });
  if (!address) throw new NotFoundError('Address');
  await prisma.address.delete({ where: { id: addressId } });
}

export async function submitSellerVerification(userId: string, data: any) {
  const existing = await prisma.sellerVerification.findUnique({
    where: { userId },
  });
  if (existing) throw new ConflictError('Verification already submitted');

  return prisma.sellerVerification.create({
    data: { ...data, userId },
  });
}

export async function getVerificationStatus(userId: string) {
  const verification = await prisma.sellerVerification.findUnique({
    where: { userId },
  });
  return verification || { status: 'NOT_SUBMITTED' };
}

export async function getUserStats(userId: string): Promise<UserStats> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      _count: { select: { products: true, orders: true, reviews: true } },
    },
  });
  if (!user) throw new NotFoundError('User');

  const revenue = await prisma.orderItem.aggregate({
    where: { sellerId: userId },
    _sum: { total: true },
  });

  const avgRating = await prisma.review.aggregate({
    where: { product: { sellerId: userId } },
    _avg: { rating: true },
  });

  return {
    totalProducts: user._count.products,
    totalOrders: user._count.orders,
    totalRevenue: revenue._sum.total?.toNumber() || 0,
    averageRating: avgRating._avg.rating || 0,
    totalReviews: user._count.reviews,
    totalSales: user._count.orders,
  };
}
