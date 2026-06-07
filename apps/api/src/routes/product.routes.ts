import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { authenticate } from '../middlewares/auth';
import { paginationMiddleware } from '../middlewares/pagination';

const router = Router();

router.get('/', paginationMiddleware, productController.listProducts);
router.get('/slug/:slug', productController.getProductBySlug);
router.get('/:id', productController.getProduct);
router.post('/', authenticate, productController.createProduct);
router.patch('/:id', authenticate, productController.updateProduct);
router.delete('/:id', authenticate, productController.deleteProduct);
router.post('/:id/images', authenticate, productController.addImage);
router.delete('/:id/images/:imageId', authenticate, productController.removeImage);
router.post('/:id/view', productController.recordView);

export default router;
