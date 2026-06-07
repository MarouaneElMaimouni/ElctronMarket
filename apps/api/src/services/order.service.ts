import prisma from '../config/database';
import { NotFoundError, AppError } from '../utils/errors';
import { generateOrderNumber } from '@electron-marketplace/utils';
import { OrderData, CreateOrderInput } from '@electron-marketplace/types';
import { sendOrderConfirmationEmail, sendShippingUpdateEmail } from './email.service';

function toOrderData(order: any): OrderData {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    buyerId: order.buyerId,
    status: order.status,
    paymentStatus: order.paymentStatus,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    taxAmount: Number(order.taxAmount),
    discountAmount: Number(order.discountAmount),
    total: Number(order.total),
    currency: order.currency,
    shippingMethod: order.shippingMethod,
    trackingNumber: order.trackingNumber,
    trackingUrl: order.trackingUrl,
    carrier: order.carrier,
    invoiceUrl: order.invoiceUrl,
    items: order.items?.map((item: any) => ({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      sellerId: item.sellerId,
      title: item.title,
      sku: item.sku,
      price: Number(item.price),
      quantity: item.quantity,
      total: Number(item.total),
      status: item.status,
      product: {
        id: item.product.id,
        slug: item.product.slug,
        images: item.product.images?.map((img: any) => ({ url: img.url, isPrimary: img.isPrimary })) || [],
      },
    })) || [],
    shippingAddress: order.shippingAddress as any,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

export async function createOrder(buyerId: string, input: CreateOrderInput): Promise<OrderData> {
  const cart = await prisma.cart.findUnique({
    where: { userId: buyerId },
    include: {
      items: {
        include: {
          product: { include: { images: { where: { isPrimary: true }, take: 1 } } },
          variant: true,
        },
      },
    },
  });
  if (!cart || cart.items.length === 0) throw new AppError(400, 'Cart is empty');

  const address = await prisma.address.findFirst({
    where: { id: input.shippingAddressId, userId: buyerId },
  });
  if (!address) throw new NotFoundError('Address');

  let discountAmount = 0;
  let couponId: string | undefined;

  if (input.couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: input.couponCode } });
    if (!coupon || !coupon.isActive) throw new AppError(400, 'Invalid or expired coupon');
    if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new AppError(400, 'Coupon expired');
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) throw new AppError(400, 'Coupon max uses reached');
    couponId = coupon.id;

    if (coupon.type === 'PERCENTAGE') {
      const subtotal = cart.items.reduce((sum, item) => {
        const price = item.variant ? Number(item.variant.price) : Number(item.product.price);
        return sum + price * item.quantity;
      }, 0);
      discountAmount = (subtotal * Number(coupon.value)) / 100;
    } else if (coupon.type === 'FIXED_AMOUNT') {
      discountAmount = Number(coupon.value);
    }
  }

  const subtotal = cart.items.reduce((sum, item) => {
    const price = item.variant ? Number(item.variant.price) : Number(item.product.price);
    return sum + price * item.quantity;
  }, 0);

  const shippingCost = input.shippingMethod === 'EXPRESS' ? 14.99 : 4.99;
  const taxAmount = (subtotal - discountAmount) * 0.2;
  const total = Math.max(0, subtotal + shippingCost + taxAmount - discountAmount);

  const orderNumber = generateOrderNumber();

  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        orderNumber,
        buyerId,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        subtotal,
        shippingCost,
        taxAmount,
        discountAmount,
        total,
        shippingMethod: input.shippingMethod,
        shippingAddress: JSON.parse(JSON.stringify(address)),
        couponId,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            sellerId: item.product.sellerId,
            title: item.product.title,
            sku: item.variant?.sku || item.product.sku,
            price: item.variant ? Number(item.variant.price) : Number(item.product.price),
            quantity: item.quantity,
            total: (item.variant ? Number(item.variant.price) : Number(item.product.price)) * item.quantity,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: { include: { images: true } },
          },
        },
      },
    });

    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: { decrement: item.quantity },
          totalSold: { increment: item.quantity },
        },
      });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    if (couponId) {
      await tx.coupon.update({
        where: { id: couponId },
        data: { usedCount: { increment: 1 } },
      });
      await tx.couponUsage.create({
        data: { couponId, userId: buyerId, orderId: newOrder.id },
      });
    }

    await tx.notification.create({
      data: {
        userId: buyerId,
        type: 'ORDER_UPDATE',
        title: 'Commande confirmée',
        body: `Votre commande #${orderNumber} a été créée avec succès.`,
        data: { orderId: newOrder.id, orderNumber },
        link: `/orders/${orderNumber}`,
      },
    });

    return newOrder;
  });

  const user = await prisma.user.findUnique({ where: { id: buyerId } });
  if (user) {
    sendOrderConfirmationEmail(user.email, orderNumber);
  }

  const fullOrder = await prisma.order.findUnique({
    where: { id: order.id },
    include: {
      items: {
        include: {
          product: { include: { images: true } },
        },
      },
    },
  });

  return toOrderData(fullOrder);
}

export async function getOrderById(orderId: string): Promise<OrderData> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: { include: { images: true } },
        },
      },
    },
  });
  if (!order) throw new NotFoundError('Order');
  return toOrderData(order);
}

export async function getOrderByNumber(orderNumber: string): Promise<OrderData> {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: {
        include: {
          product: { include: { images: true } },
        },
      },
    },
  });
  if (!order) throw new NotFoundError('Order');
  return toOrderData(order);
}

export async function listUserOrders(buyerId: string, pagination: any) {
  const where = { buyerId };
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: { include: { images: { where: { isPrimary: true }, take: 1 } } },
          },
        },
      },
      orderBy: { [pagination.sort || 'createdAt']: pagination.order || 'desc' },
      skip: pagination.skip || 0,
      take: pagination.limit || 20,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    data: orders.map(toOrderData),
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

export async function updateOrderStatus(orderId: string, status: string, data?: any): Promise<OrderData> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new NotFoundError('Order');

  const updateData: any = { status };
  if (status === 'SHIPPED') {
    updateData.trackingNumber = data?.trackingNumber;
    updateData.trackingUrl = data?.trackingUrl;
    updateData.carrier = data?.carrier;
    updateData.shippedAt = new Date();
  }
  if (status === 'DELIVERED') updateData.deliveredAt = new Date();
  if (status === 'CANCELLED') {
    updateData.cancelledAt = new Date();
    updateData.cancelReason = data?.cancelReason;
  }
  if (data?.adminNote) updateData.adminNote = data.adminNote;

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: updateData,
    include: {
      items: {
        include: {
          product: { include: { images: true } },
        },
      },
    },
  });

  if (status === 'SHIPPED' && data?.trackingNumber) {
    const buyer = await prisma.user.findUnique({ where: { id: order.buyerId } });
    if (buyer) {
      sendShippingUpdateEmail(buyer.email, order.orderNumber, data.trackingNumber);
    }
  }

  return toOrderData(updated);
}

export async function getSellerOrders(sellerId: string, pagination: any) {
  const where = { items: { some: { sellerId } } };
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: {
          where: { sellerId },
          include: {
            product: { include: { images: { where: { isPrimary: true }, take: 1 } } },
          },
        },
        buyer: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { [pagination.sort || 'createdAt']: pagination.order || 'desc' },
      skip: pagination.skip || 0,
      take: pagination.limit || 20,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    data: orders.map(toOrderData),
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
