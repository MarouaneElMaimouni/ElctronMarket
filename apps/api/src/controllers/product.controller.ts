import { Request, Response, NextFunction } from 'express';
import * as productService from '../services/product.service';
import { createProductSchema, updateProductSchema, productFilterSchema } from '../validators/product.validator';
import { HttpStatus } from '../utils/errors';

export async function createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sellerId = (req as any).user.userId;
    const data = createProductSchema.parse(req.body);
    const product = await productService.createProduct(sellerId, data);
    res.status(HttpStatus.CREATED).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function getProductBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { slug } = req.params;
    const product = await productService.getProductBySlug(slug);
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function listSellerProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sellerId = (req as any).user.userId;
    const pagination = (req as any).pagination;
    const result = await productService.listSellerProducts(sellerId, pagination);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function listProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const filters = productFilterSchema.parse(req.query);
    const pagination = (req as any).pagination;
    const result = await productService.listProducts(filters, pagination);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sellerId = (req as any).user.userId;
    const data = updateProductSchema.parse(req.body);
    const product = await productService.updateProduct(req.params.id, sellerId, data);
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sellerId = (req as any).user.userId;
    await productService.deleteProduct(req.params.id, sellerId);
    res.status(HttpStatus.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}

export async function addImage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sellerId = (req as any).user.userId;
    const image = await productService.addProductImage(req.params.id, sellerId, req.body);
    res.status(HttpStatus.CREATED).json({ success: true, data: image });
  } catch (error) {
    next(error);
  }
}

export async function removeImage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sellerId = (req as any).user.userId;
    await productService.removeProductImage(req.params.id, sellerId, req.params.imageId);
    res.status(HttpStatus.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}

export async function recordView(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user?.userId;
    const sessionId = req.headers['x-session-id'] as string;
    const ip = req.ip;
    await productService.incrementView(req.params.id, userId, sessionId, ip);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
