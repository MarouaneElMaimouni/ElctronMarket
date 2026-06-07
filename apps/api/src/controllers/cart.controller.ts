import { Request, Response, NextFunction } from 'express';
import * as cartService from '../services/cart.service';
import { addToCartSchema, updateCartItemSchema, applyCouponSchema, mergeCartSchema } from '../validators/cart.validator';

export async function getCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user?.userId;
    const sessionId = req.headers['x-session-id'] as string;
    const cart = await cartService.getCart(userId, sessionId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
}

export async function addToCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user?.userId;
    const sessionId = req.headers['x-session-id'] as string;
    const data = addToCartSchema.parse(req.body);
    const cart = await cartService.addToCart(userId, sessionId, data.productId, data.quantity, data.variantId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
}

export async function updateCartItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user?.userId;
    const sessionId = req.headers['x-session-id'] as string;
    const data = updateCartItemSchema.parse(req.body);
    const cart = await cartService.updateCartItem(req.params.itemId, data.quantity, userId, sessionId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
}

export async function removeCartItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user?.userId;
    const sessionId = req.headers['x-session-id'] as string;
    const cart = await cartService.removeCartItem(req.params.itemId, userId, sessionId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
}

export async function clearCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user?.userId;
    const sessionId = req.headers['x-session-id'] as string;
    const cart = await cartService.clearCart(userId, sessionId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
}

export async function mergeCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = mergeCartSchema.parse(req.body);
    const cart = await cartService.mergeCart(data.sessionId, userId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
}

export async function applyCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = applyCouponSchema.parse(req.body);
    res.json({ success: true, data: { couponCode: data.code } });
  } catch (error) {
    next(error);
  }
}
