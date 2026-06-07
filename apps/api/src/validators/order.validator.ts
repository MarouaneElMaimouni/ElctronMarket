import { z } from 'zod';
import { ShippingMethod } from '@electron-marketplace/types';

export const createOrderSchema = z.object({
  shippingAddressId: z.string().uuid('Invalid address ID'),
  shippingMethod: z.nativeEnum(ShippingMethod),
  couponCode: z.string().optional(),
  paymentMethodId: z.string().min(1),
  buyerNote: z.string().max(500).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
    'REFUNDED',
  ]),
  trackingNumber: z.string().optional(),
  trackingUrl: z.string().url().optional(),
  carrier: z.string().optional(),
  cancelReason: z.string().optional(),
  adminNote: z.string().optional(),
});
