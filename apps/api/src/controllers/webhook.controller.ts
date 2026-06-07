import { Request, Response, NextFunction } from 'express';
import * as paymentService from '../services/payment.service';
import { logger } from '../utils/logger';

export async function handleStripeWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const signature = req.headers['stripe-signature'] as string;
    if (!signature) {
      res.status(400).json({ error: 'Missing stripe-signature header' });
      return;
    }

    const result = await paymentService.handleStripeWebhook(
      JSON.stringify(req.body),
      signature,
    );

    res.json(result);
  } catch (error) {
    logger.error('Webhook error:', error);
    res.status(400).json({ error: 'Webhook error' });
  }
}
