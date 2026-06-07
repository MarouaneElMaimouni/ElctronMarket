import { Request, Response, NextFunction } from 'express';
import * as wishlistService from '../services/wishlist.service';
import { createWishlistSchema, updateWishlistSchema, addToWishlistSchema, priceAlertSchema } from '../validators/wishlist.validator';
import { HttpStatus } from '../utils/errors';

export async function createWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = createWishlistSchema.parse(req.body);
    const wishlist = await wishlistService.createWishlist(userId, data.name, data.isPublic);
    res.status(HttpStatus.CREATED).json({ success: true, data: wishlist });
  } catch (error) {
    next(error);
  }
}

export async function listWishlists(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const wishlists = await wishlistService.listWishlists(userId);
    res.json({ success: true, data: wishlists });
  } catch (error) {
    next(error);
  }
}

export async function getWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const wishlist = await wishlistService.getWishlist(req.params.wishlistId, userId);
    res.json({ success: true, data: wishlist });
  } catch (error) {
    next(error);
  }
}

export async function updateWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = updateWishlistSchema.parse(req.body);
    const wishlist = await wishlistService.updateWishlist(req.params.wishlistId, userId, data);
    res.json({ success: true, data: wishlist });
  } catch (error) {
    next(error);
  }
}

export async function deleteWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    await wishlistService.deleteWishlist(req.params.wishlistId, userId);
    res.status(HttpStatus.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}

export async function addToWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = addToWishlistSchema.parse(req.body);
    const wishlist = await wishlistService.addToWishlist(userId, data.productId, data.wishlistId);
    res.json({ success: true, data: wishlist });
  } catch (error) {
    next(error);
  }
}

export async function removeFromWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const wishlist = await wishlistService.removeFromWishlist(req.params.wishlistId, req.params.productId, userId);
    res.json({ success: true, data: wishlist });
  } catch (error) {
    next(error);
  }
}

export async function shareWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const shareToken = await wishlistService.shareWishlist(req.params.wishlistId, userId);
    res.json({ success: true, data: { shareToken } });
  } catch (error) {
    next(error);
  }
}

export async function getSharedWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const wishlist = await wishlistService.getSharedWishlist(req.params.shareToken);
    res.json({ success: true, data: wishlist });
  } catch (error) {
    next(error);
  }
}

export async function createPriceAlert(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = priceAlertSchema.parse(req.body);
    const alert = await wishlistService.createPriceAlert(userId, data.productId, data.targetPrice);
    res.status(HttpStatus.CREATED).json({ success: true, data: alert });
  } catch (error) {
    next(error);
  }
}

export async function listPriceAlerts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const alerts = await wishlistService.listPriceAlerts(userId);
    res.json({ success: true, data: alerts });
  } catch (error) {
    next(error);
  }
}

export async function deletePriceAlert(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    await wishlistService.deletePriceAlert(req.params.alertId, userId);
    res.status(HttpStatus.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}
