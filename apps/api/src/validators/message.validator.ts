import { z } from 'zod';

export const sendMessageSchema = z.object({
  conversationId: z.string().uuid().optional(),
  receiverId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
  orderId: z.string().uuid().optional(),
  subject: z.string().max(200).optional(),
  content: z.string().min(1).max(5000),
  attachments: z
    .array(
      z.object({
        url: z.string(),
        type: z.string(),
        name: z.string(),
      }),
    )
    .max(5)
    .optional(),
});

export const conversationFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
  archived: z.coerce.boolean().optional(),
});
