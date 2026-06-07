import { Router } from 'express';
import * as reviewController from '../controllers/review.controller';
import { authenticate, requireRole } from '../middlewares/auth';
import { paginationMiddleware } from '../middlewares/pagination';
import { UserRole } from '@electron-marketplace/types';

const router = Router();

router.post('/', authenticate, reviewController.createReview);
router.get('/product/:productId', paginationMiddleware, reviewController.getProductReviews);
router.get('/product/:productId/stats', reviewController.getReviewStats);
router.post('/:reviewId/vote', authenticate, reviewController.voteReview);
router.post('/:reviewId/moderate', authenticate, requireRole(UserRole.ADMIN, UserRole.MODERATOR), reviewController.moderateReview);
router.post('/:reviewId/respond', authenticate, reviewController.sellerRespond);

export default router;
