import prisma from '../config/database';
import { logger } from '../utils/logger';

export async function cleanupJob(): Promise<void> {
  try {
    const now = new Date();

    const expiredTokens = await prisma.passwordResetToken.deleteMany({
      where: { expiresAt: { lt: now }, used: false },
    });

    const oldRefreshTokens = await prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: now } },
    });

    const expiredCoupons = await prisma.coupon.updateMany({
      where: { expiresAt: { lt: now }, isActive: true },
      data: { isActive: false },
    });

    const expiredBanners = await prisma.banner.updateMany({
      where: { expiresAt: { lt: now }, isActive: true },
      data: { isActive: false },
    });

    const oldViews = await prisma.productView.deleteMany({
      where: { createdAt: { lt: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) } },
    });

    logger.info('Cleanup completed', {
      expiredTokens: expiredTokens.count,
      oldRefreshTokens: oldRefreshTokens.count,
      expiredCoupons: expiredCoupons.count,
      expiredBanners: expiredBanners.count,
      oldViews: oldViews.count,
    });
  } catch (error) {
    logger.error('Cleanup job failed:', error);
  }
}
