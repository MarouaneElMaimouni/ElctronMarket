import stripe from '../config/stripe';
import prisma from '../config/database';
import { AppError, NotFoundError } from '../utils/errors';
import { logger } from '../utils/logger';

export async function createPaymentIntent(orderId: string, buyerId: string) {
  if (!stripe) throw new AppError(503, 'Payment service unavailable');

  const order = await prisma.order.findFirst({
    where: { id: orderId, buyerId },
  });
  if (!order) throw new NotFoundError('Order');
  if (order.paymentStatus !== 'PENDING') throw new AppError(400, 'Payment already processed');

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(Number(order.total) * 100),
    currency: order.currency.toLowerCase(),
    metadata: { orderId: order.id, orderNumber: order.orderNumber },
    automatic_payment_methods: { enabled: true },
  });

  await prisma.order.update({
    where: { id: orderId },
    data: { stripePaymentIntentId: paymentIntent.id },
  });

  return { clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id };
}

export async function handleStripeWebhook(rawBody: string, signature: string) {
  if (!stripe) throw new AppError(503, 'Payment service unavailable');

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    throw new AppError(400, 'Invalid webhook signature');
  }

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const paymentIntent = event.data.object;
      await prisma.order.update({
        where: { stripePaymentIntentId: paymentIntent.id },
        data: {
          paymentStatus: 'SUCCEEDED',
          paidAt: new Date(),
          status: 'CONFIRMED',
        },
      });
      break;
    }
    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object;
      await prisma.order.update({
        where: { stripePaymentIntentId: paymentIntent.id },
        data: { paymentStatus: 'FAILED' },
      });
      break;
    }
    case 'charge.refunded': {
      const charge = event.data.object;
      const paymentIntentId = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id;
      if (paymentIntentId) {
        const refundedAmount = charge.amount_refunded;
        const isPartial = refundedAmount < charge.amount;
        await prisma.order.update({
          where: { stripePaymentIntentId: paymentIntentId },
          data: {
            paymentStatus: isPartial ? 'PARTIALLY_REFUNDED' : 'REFUNDED',
            status: isPartial ? undefined : 'REFUNDED',
          },
        });
      }
      break;
    }
  }

  return { received: true };
}

export async function refundPayment(orderId: string, amount?: number) {
  if (!stripe) throw new AppError(503, 'Payment service unavailable');

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new NotFoundError('Order');
  if (!order.stripePaymentIntentId) throw new AppError(400, 'No payment to refund');

  const refundParams: any = { payment_intent: order.stripePaymentIntentId };
  if (amount) {
    refundParams.amount = Math.round(amount * 100);
  }

  const refund = await stripe.refunds.create(refundParams);

  await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: amount ? 'PARTIALLY_REFUNDED' : 'REFUNDED',
      status: amount ? undefined : 'REFUNDED',
    },
  });

  return { refundId: refund.id, status: refund.status };
}
