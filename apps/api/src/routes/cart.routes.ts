import { Router } from 'express';
import * as cartController from '../controllers/cart.controller';
import { authenticate, optionalAuth } from '../middlewares/auth';

const router = Router();

router.get('/', optionalAuth, cartController.getCart);
router.post('/items', optionalAuth, cartController.addToCart);
router.patch('/items/:itemId', optionalAuth, cartController.updateCartItem);
router.delete('/items/:itemId', optionalAuth, cartController.removeCartItem);
router.delete('/', optionalAuth, cartController.clearCart);
router.post('/merge', authenticate, cartController.mergeCart);
router.post('/coupon', optionalAuth, cartController.applyCoupon);

export default router;
