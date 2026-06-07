import { Request, Response, NextFunction } from 'express';
import * as orderService from '../services/order.service';
import { createOrderSchema, updateOrderStatusSchema } from '../validators/order.validator';
import { HttpStatus } from '../utils/errors';

export async function createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const buyerId = (req as any).user.userId;
    const data = createOrderSchema.parse(req.body);
    const order = await orderService.createOrder(buyerId, data);
    res.status(HttpStatus.CREATED).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function getOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function getOrderByNumber(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { orderNumber } = req.params;
    const order = await orderService.getOrderByNumber(orderNumber);
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function listOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const pagination = (req as any).pagination;
    const result = await orderService.listUserOrders(userId, pagination);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = updateOrderStatusSchema.parse(req.body);
    const order = await orderService.updateOrderStatus(req.params.id, data.status, data);
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}
