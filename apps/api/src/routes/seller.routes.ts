import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { authenticate } from '../middlewares/auth';
import { paginationMiddleware } from '../middlewares/pagination';

const router = Router();

router.get('/products', authenticate, paginationMiddleware, productController.listSellerProducts);

export default router;
