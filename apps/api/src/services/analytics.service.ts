import prisma from '../config/database';

export async function recordProductView(productId: string, userId?: string, sessionId?: string, ip?: string): Promise<void> {
  await prisma.productView.create({
    data: { productId, userId, sessionId, ip },
  });
  await prisma.product.update({
    where: { id: productId },
    data: { totalViews: { increment: 1 } },
  });
}

export async function getProductViewStats(productId: string, days: number = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [totalViews, dailyViews] = await Promise.all([
    prisma.productView.count({
      where: { productId, createdAt: { gte: since } },
    }),
    prisma.productView.groupBy({
      by: ['createdAt'],
      where: { productId, createdAt: { gte: since } },
      _count: { id: true },
    }),
  ]);

  const dailyMap: Record<string, number> = {};
  dailyViews.forEach((v) => {
    const day = v.createdAt.toISOString().split('T')[0];
    dailyMap[day] = (dailyMap[day] || 0) + v._count.id;
  });

  return { totalViews, dailyViews: dailyMap, period: `${days} days` };
}

export async function getDashboardStats() {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalUsers,
    newUsers,
    totalProducts,
    totalOrders,
    revenue,
    monthlyRevenue,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: firstDay } } }),
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.order.aggregate({
      where: { createdAt: { gte: firstDay }, paymentStatus: 'SUCCEEDED' },
      _sum: { total: true },
    }),
  ]);

  const ordersByStatus = await prisma.order.groupBy({
    by: ['status'],
    _count: { id: true },
  });

  const topProducts = await prisma.product.findMany({
    orderBy: { totalSold: 'desc' },
    take: 10,
    select: { id: true, title: true, slug: true, totalSold: true, totalViews: true, price: true },
  });

  return {
    totalUsers,
    newUsers,
    totalProducts,
    totalOrders,
    totalRevenue: revenue._sum.total?.toNumber() || 0,
    monthlyRevenue: monthlyRevenue._sum.total?.toNumber() || 0,
    ordersByStatus: ordersByStatus.map((o) => ({ status: o.status, count: o._count.id })),
    topProducts,
  };
}
