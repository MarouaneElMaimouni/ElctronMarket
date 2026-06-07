import { Router } from 'express';
import * as wishlistController from '../controllers/wishlist.controller';
import { authenticate, optionalAuth } from '../middlewares/auth';

const router = Router();

router.get('/', authenticate, wishlistController.listWishlists);
router.post('/', authenticate, wishlistController.createWishlist);
router.get('/:wishlistId', authenticate, wishlistController.getWishlist);
router.patch('/:wishlistId', authenticate, wishlistController.updateWishlist);
router.delete('/:wishlistId', authenticate, wishlistController.deleteWishlist);
router.post('/items', authenticate, wishlistController.addToWishlist);
router.delete('/:wishlistId/items/:productId', authenticate, wishlistController.removeFromWishlist);
router.post('/:wishlistId/share', authenticate, wishlistController.shareWishlist);
router.get('/shared/:shareToken', optionalAuth, wishlistController.getSharedWishlist);
router.get('/price-alerts', authenticate, wishlistController.listPriceAlerts);
router.post('/price-alerts', authenticate, wishlistController.createPriceAlert);
router.delete('/price-alerts/:alertId', authenticate, wishlistController.deletePriceAlert);

export default router;
