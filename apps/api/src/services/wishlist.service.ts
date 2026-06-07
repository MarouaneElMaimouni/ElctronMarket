import prisma from '../config/database';
import { NotFoundError } from '../utils/errors';
import { generateToken } from '../utils/helpers';
import { WishlistData } from '@electron-marketplace/types';

function toWishlistData(wishlist: any): WishlistData {
  return {
    id: wishlist.id,
    name: wishlist.name,
    isPublic: wishlist.isPublic,
    shareToken: wishlist.shareToken,
    items: wishlist.items?.map((item: any) => ({
      id: item.id,
      productId: item.productId,
      addedAt: item.addedAt.toISOString(),
      product: {
        id: item.product.id,
        title: item.product.title,
        slug: item.product.slug,
        price: Number(item.product.price),
        compareAtPrice: item.product.compareAtPrice ? Number(item.product.compareAtPrice) : null,
        averageRating: item.product.averageRating ? Number(item.product.averageRating) : null,
        totalReviews: item.product.totalReviews,
        images: item.product.images?.map((img: any) => ({ url: img.url, isPrimary: img.isPrimary })) || [],
      },
    })) || [],
    createdAt: wishlist.createdAt.toISOString(),
  };
}

export async function createWishlist(userId: string, name: string, isPublic: boolean = false): Promise<WishlistData> {
  const wishlist = await prisma.wishlist.create({
    data: { userId, name, isPublic },
    include: { items: { include: { product: { include: { images: true } } } } },
  });
  return toWishlistData(wishlist);
}

export async function listWishlists(userId: string): Promise<WishlistData[]> {
  const wishlists = await prisma.wishlist.findMany({
    where: { userId },
    include: { items: { include: { product: { include: { images: true } } } } },
    orderBy: { createdAt: 'desc' },
  });
  return wishlists.map(toWishlistData);
}

export async function getWishlist(wishlistId: string, userId?: string): Promise<WishlistData> {
  const where: any = { id: wishlistId };
  if (userId) where.userId = userId;
  const wishlist = await prisma.wishlist.findFirst({
    where,
    include: { items: { include: { product: { include: { images: true } } } } },
  });
  if (!wishlist) throw new NotFoundError('Wishlist');
  return toWishlistData(wishlist);
}

export async function updateWishlist(wishlistId: string, userId: string, data: any): Promise<WishlistData> {
  const wishlist = await prisma.wishlist.findFirst({ where: { id: wishlistId, userId } });
  if (!wishlist) throw new NotFoundError('Wishlist');

  const updated = await prisma.wishlist.update({
    where: { id: wishlistId },
    data,
    include: { items: { include: { product: { include: { images: true } } } } },
  });
  return toWishlistData(updated);
}

export async function deleteWishlist(wishlistId: string, userId: string): Promise<void> {
  const wishlist = await prisma.wishlist.findFirst({ where: { id: wishlistId, userId } });
  if (!wishlist) throw new NotFoundError('Wishlist');
  await prisma.wishlist.delete({ where: { id: wishlistId } });
}

export async function addToWishlist(userId: string, productId: string, wishlistId?: string): Promise<WishlistData> {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new NotFoundError('Product');

  let wishlist: any;
  if (wishlistId) {
    wishlist = await prisma.wishlist.findFirst({ where: { id: wishlistId, userId } });
    if (!wishlist) throw new NotFoundError('Wishlist');
  } else {
    wishlist = await prisma.wishlist.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
    if (!wishlist) {
      wishlist = await prisma.wishlist.create({ data: { userId } });
    }
  }

  await prisma.wishlistItem.upsert({
    where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
    create: { wishlistId: wishlist.id, productId },
    update: {},
  });

  const updated = await prisma.wishlist.findUnique({
    where: { id: wishlist.id },
    include: { items: { include: { product: { include: { images: true } } } } },
  });
  return toWishlistData(updated);
}

export async function removeFromWishlist(wishlistId: string, productId: string, userId: string): Promise<WishlistData> {
  const wishlist = await prisma.wishlist.findFirst({ where: { id: wishlistId, userId } });
  if (!wishlist) throw new NotFoundError('Wishlist');

  await prisma.wishlistItem.deleteMany({
    where: { wishlistId, productId },
  });

  const updated = await prisma.wishlist.findUnique({
    where: { id: wishlist.id },
    include: { items: { include: { product: { include: { images: true } } } } },
  });
  return toWishlistData(updated);
}

export async function shareWishlist(wishlistId: string, userId: string): Promise<string> {
  const wishlist = await prisma.wishlist.findFirst({ where: { id: wishlistId, userId } });
  if (!wishlist) throw new NotFoundError('Wishlist');

  const shareToken = wishlist.shareToken || generateToken(8);

  if (!wishlist.shareToken) {
    await prisma.wishlist.update({
      where: { id: wishlistId },
      data: { shareToken, isPublic: true },
    });
  }

  return shareToken;
}

export async function getSharedWishlist(shareToken: string): Promise<WishlistData> {
  const wishlist = await prisma.wishlist.findFirst({
    where: { shareToken, isPublic: true },
    include: { items: { include: { product: { include: { images: true } } } } },
  });
  if (!wishlist) throw new NotFoundError('Wishlist');
  return toWishlistData(wishlist);
}

export async function createPriceAlert(userId: string, productId: string, targetPrice: number) {
  return prisma.priceAlert.create({
    data: { userId, productId, targetPrice },
  });
}

export async function listPriceAlerts(userId: string) {
  return prisma.priceAlert.findMany({
    where: { userId, isActive: true },
    include: { product: { select: { id: true, title: true, slug: true, price: true, images: { where: { isPrimary: true }, take: 1 } } } },
    orderBy: { createdAt: 'desc' },
  });
}

export async function deletePriceAlert(alertId: string, userId: string): Promise<void> {
  const alert = await prisma.priceAlert.findFirst({ where: { id: alertId, userId } });
  if (!alert) throw new NotFoundError('Price alert');
  await prisma.priceAlert.delete({ where: { id: alertId } });
}
