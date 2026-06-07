import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.get('/profile', authenticate, userController.getProfile);
router.patch('/profile', authenticate, userController.updateProfile);
router.get('/addresses', authenticate, userController.getAddresses);
router.post('/addresses', authenticate, userController.createAddress);
router.patch('/addresses/:addressId', authenticate, userController.updateAddress);
router.delete('/addresses/:addressId', authenticate, userController.deleteAddress);
router.post('/seller-verification', authenticate, userController.submitSellerVerification);
router.get('/seller-verification', authenticate, userController.getVerificationStatus);
router.get('/stats', authenticate, userController.getUserStats);

export default router;
