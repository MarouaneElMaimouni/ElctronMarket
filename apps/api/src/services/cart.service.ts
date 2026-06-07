import prisma from '../config/database';
import { NotFoundError, AppError } from '../utils/errors';
import { CartData } from '@electron-marketplace/types';

async function getCartData(cart: any): Promise<CartData> {
  const items = cart.items || [];
  const subtotal = items.reduce((sum: number, item: any) => {
    const price = item.variant ? Number(item.variant.price) : Number(item.product.price);
    return sum + price * item.quantity;
  }, 0);

  return {
    id: cart.id,
    items: items.map((item: any) => ({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      savedForLater: item.savedForLater,
      product: {
        id: item.product.id,
        title: item.product.title,
        slug: item.product.slug,
        price: Number(item.product.price),
        compareAtPrice: item.product.compareAtPrice ? Number(item.product.compareAtPrice) : null,
        stock: item.product.stock,
        images: item.product.images?.map((img: any) => ({
          url: img.url,
          isPrimary: img.isPrimary,
        })) || [],
        sellerId: item.product.sellerId,
        sellerName: item.product.seller?.firstName || '',
      },
      variant: item.variant ? {
        id: item.variant.id,
        sku: item.variant.sku,
        price: Number(item.variant.price),
        stock: item.variant.stock,
        attributes: item.variant.attributes as Record<string, string>,
      } : null,
      total: item.variant ? Number(item.variant.price) * item.quantity : Number(item.product.price) * item.quantity,
    })),
    subtotal,
    discountAmount: 0,
    shippingCost: 0,
    taxAmount: 0,
    total: subtotal,
    itemCount: items.reduce((sum: number, i: any) => sum + i.quantity, 0),
    couponCode: null,
  };
}

async function findOrCreateCart(userId?: string, sessionId?: string) {
  if (userId) {
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: { include: { images: true, seller: { select: { id: true, firstName: true } } } },
            variant: true,
          },
        },
      },
    });
    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: { include: { images: true, seller: { select: { id: true, firstName: true } } } },
              variant: true,
            },
          },
        },
      });
    }
    return cart;
  }

  if (sessionId) {
    let cart = await prisma.cart.findUnique({
      where: { sessionId },
      include: {
        items: {
          include: {
            product: { include: { images: true, seller: { select: { id: true, firstName: true } } } },
            variant: true,
          },
        },
      },
    });
    if (!cart) {
      cart = await prisma.cart.create({
        data: { sessionId },
        include: {
          items: {
            include: {
              product: { include: { images: true, seller: { select: { id: true, firstName: true } } } },
              variant: true,
            },
          },
        },
      });
    }
    return cart;
  }

  throw new AppError(400, 'userId or sessionId required');
}

export async function getCart(userId?: string, sessionId?: string): Promise<CartData> {
  const cart = await findOrCreateCart(userId, sessionId);
  return getCartData(cart);
}

export async function addToCart(
  userId: string | undefined,
  sessionId: string | undefined,
  productId: string,
  quantity: number,
  variantId?: string,
): Promise<CartData> {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new NotFoundError('Product');
  if (product.status !== 'ACTIVE') throw new AppError(400, 'Product is not available');

  const cart = await findOrCreateCart(userId, sessionId);

  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_productId_variantId: { cartId: cart.id, productId, variantId: variantId || '' } },
  });

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, variantId, quantity },
    });
  }

  const updatedCart = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      items: {
        include: {
          product: { include: { images: true, seller: { select: { id: true, firstName: true } } } },
          variant: true,
        },
      },
    },
  });

  return getCartData(updatedCart);
}

export async function updateCartItem(
  cartItemId: string,
  quantity: number,
  userId?: string,
  sessionId?: string,
): Promise<CartData> {
  const cart = await findOrCreateCart(userId, sessionId);
  const item = await prisma.cartItem.findFirst({
    where: { id: cartItemId, cartId: cart.id },
  });
  if (!item) throw new NotFoundError('Cart item');

  await prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity },
  });

  const updatedCart = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      items: {
        include: {
          product: { include: { images: true, seller: { select: { id: true, firstName: true } } } },
          variant: true,
        },
      },
    },
  });

  return getCartData(updatedCart);
}

export async function removeCartItem(cartItemId: string, userId?: string, sessionId?: string): Promise<CartData> {
  const cart = await findOrCreateCart(userId, sessionId);
  const item = await prisma.cartItem.findFirst({
    where: { id: cartItemId, cartId: cart.id },
  });
  if (!item) throw new NotFoundError('Cart item');

  await prisma.cartItem.delete({ where: { id: cartItemId } });

  const updatedCart = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      items: {
        include: {
          product: { include: { images: true, seller: { select: { id: true, firstName: true } } } },
          variant: true,
        },
      },
    },
  });

  return getCartData(updatedCart);
}

export async function clearCart(userId?: string, sessionId?: string): Promise<CartData> {
  const cart = await findOrCreateCart(userId, sessionId);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  const updatedCart = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      items: {
        include: {
          product: { include: { images: true, seller: { select: { id: true, firstName: true } } } },
          variant: true,
        },
      },
    },
  });

  return getCartData(updatedCart);
}

export async function mergeCart(sessionId: string, userId: string): Promise<CartData> {
  const sessionCart = await prisma.cart.findUnique({
    where: { sessionId },
    include: { items: true },
  });
  const userCart = await findOrCreateCart(userId);

  if (sessionCart) {
    for (const item of sessionCart.items) {
      const existing = await prisma.cartItem.findUnique({
        where: {
          cartId_productId_variantId: {
            cartId: userCart.id,
            productId: item.productId,
            variantId: item.variantId || '',
          },
        },
      });

      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: existing.quantity + item.quantity },
        });
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: userCart.id,
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          },
        });
      }
    }

    await prisma.cart.delete({ where: { id: sessionCart.id } });
  }

  const updatedCart = await prisma.cart.findUnique({
    where: { id: userCart.id },
    include: {
      items: {
        include: {
          product: { include: { images: true, seller: { select: { id: true, firstName: true } } } },
          variant: true,
        },
      },
    },
  });

  return getCartData(updatedCart);
}
