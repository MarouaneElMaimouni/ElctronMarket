import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import productRoutes from './product.routes';
import orderRoutes from './order.routes';
import cartRoutes from './cart.routes';
import reviewRoutes from './review.routes';
import wishlistRoutes from './wishlist.routes';
import messageRoutes from './message.routes';
import notificationRoutes from './notification.routes';
import adminRoutes from './admin.routes';
import categoryRoutes from './category.routes';
import sellerRoutes from './seller.routes';
import employeeRoutes from './employee.routes';
import searchRoutes from './search.routes';
import uploadRoutes from './upload.routes';
import webhookRoutes from './webhook.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/cart', cartRoutes);
router.use('/reviews', reviewRoutes);
router.use('/wishlists', wishlistRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);
router.use('/categories', categoryRoutes);
router.use('/seller', sellerRoutes);
router.use('/employee', employeeRoutes);
router.use('/search', searchRoutes);
router.use('/upload', uploadRoutes);
router.use('/webhooks', webhookRoutes);

export default router;
