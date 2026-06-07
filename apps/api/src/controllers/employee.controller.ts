import { Request, Response, NextFunction } from 'express';
import * as productService from '../services/product.service';
import { createProductSchema, updateProductSchema } from '../validators/product.validator';
import { HttpStatus } from '../utils/errors';
import prisma from '../config/database';

export async function listProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const employeeId = (req as any).user.userId;
    const pagination = (req as any).pagination;
    const result = await productService.listSellerProducts(employeeId, pagination);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const employeeId = (req as any).user.userId;
    const data = createProductSchema.parse(req.body);
    const product = await productService.createProduct(employeeId, data);
    res.status(HttpStatus.CREATED).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const product = await prisma.product.findFirst({
      where: { id, sellerId: (req as any).user.userId },
      include: { images: true, variants: true, category: true },
    });
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' });
      return;
    }
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const employeeId = (req as any).user.userId;
    const { id } = req.params;
    const data = updateProductSchema.parse(req.body);
    const product = await productService.updateProduct(id, employeeId, data);
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const employeeId = (req as any).user.userId;
    const { id } = req.params;
    await productService.deleteProduct(id, employeeId);
    res.status(HttpStatus.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}
