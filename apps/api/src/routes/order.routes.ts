import { Router } from 'express';
import * as orderController from '../controllers/order.controller';
import { authenticate } from '../middlewares/auth';
import { paginationMiddleware } from '../middlewares/pagination';

const router = Router();

router.post('/', authenticate, orderController.createOrder);
router.get('/', authenticate, paginationMiddleware, orderController.listOrders);
router.get('/number/:orderNumber', authenticate, orderController.getOrderByNumber);
router.get('/:id', authenticate, orderController.getOrder);
router.patch('/:id/status', authenticate, orderController.updateOrderStatus);

export default router;
