import prisma from '../config/database';
import { logger } from '../utils/logger';

export async function notificationsJob(): Promise<void> {
  try {
    const priceAlerts = await prisma.priceAlert.findMany({
      where: {
        isActive: true,
        triggered: false,
        product: { status: 'ACTIVE' },
      },
      include: {
        product: true,
        user: true,
      },
    });

    for (const alert of priceAlerts) {
      const currentPrice = Number(alert.product.price);
      if (currentPrice <= Number(alert.targetPrice)) {
        await prisma.$transaction([
          prisma.priceAlert.update({
            where: { id: alert.id },
            data: { triggered: true, triggeredAt: new Date() },
          }),
          prisma.notification.create({
            data: {
              userId: alert.userId,
              type: 'PRICE_ALERT',
              title: 'Alerte de prix',
              body: `Le prix de "${alert.product.title}" a atteint ${currentPrice}€`,
              data: { productId: alert.product.id, targetPrice: alert.targetPrice, currentPrice },
              link: `/products/${alert.product.slug}`,
            },
          }),
        ]);
      }
    }

    if (priceAlerts.length > 0) {
      logger.info(`Processed ${priceAlerts.length} price alerts`);
    }
  } catch (error) {
    logger.error('Notifications job failed:', error);
  }
}
