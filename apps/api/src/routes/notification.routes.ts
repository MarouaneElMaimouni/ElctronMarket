import { Router } from 'express';
import * as notificationController from '../controllers/notification.controller';
import { authenticate } from '../middlewares/auth';
import { paginationMiddleware } from '../middlewares/pagination';

const router = Router();

router.get('/', authenticate, paginationMiddleware, notificationController.listNotifications);
router.get('/unread-count', authenticate, notificationController.getUnreadCount);
router.patch('/:notificationId/read', authenticate, notificationController.markAsRead);
router.patch('/read-all', authenticate, notificationController.markAllAsRead);
router.delete('/:notificationId', authenticate, notificationController.deleteNotification);

export default router;
