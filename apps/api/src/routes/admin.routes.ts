import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middlewares/auth';
import { paginationMiddleware } from '../middlewares/pagination';
import { UserRole } from '@electron-marketplace/types';

const router = Router();

router.use(authenticate, requireRole(UserRole.ADMIN));

router.get('/dashboard', adminController.getDashboardStats);

router.get('/users', paginationMiddleware, adminController.getUsers);
router.patch('/users/:userId/ban', adminController.banUser);
router.patch('/users/:userId/unban', adminController.unbanUser);
router.patch('/users/:userId/role', adminController.updateUserRole);

router.get('/employees', paginationMiddleware, adminController.getEmployees);
router.post('/employees', adminController.createEmployee);

router.get('/verifications', adminController.getSellerVerifications);
router.patch('/verifications/:verificationId/approve', adminController.approveSellerVerification);
router.patch('/verifications/:verificationId/reject', adminController.rejectSellerVerification);

router.get('/orders', paginationMiddleware, adminController.getAllOrders);

router.get('/categories', adminController.getCategories);
router.post('/categories', adminController.createCategory);
router.patch('/categories/:categoryId', adminController.updateCategory);
router.delete('/categories/:categoryId', adminController.deleteCategory);

router.get('/banners', adminController.getBanners);
router.post('/banners', adminController.createBanner);
router.patch('/banners/:bannerId', adminController.updateBanner);
router.delete('/banners/:bannerId', adminController.deleteBanner);

router.get('/coupons', adminController.getCoupons);
router.post('/coupons', adminController.createCoupon);
router.patch('/coupons/:couponId', adminController.updateCoupon);
router.delete('/coupons/:couponId', adminController.deleteCoupon);

export default router;
