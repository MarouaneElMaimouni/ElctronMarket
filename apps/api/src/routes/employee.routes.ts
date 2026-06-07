import { Router } from 'express';
import * as employeeController from '../controllers/employee.controller';
import { authenticate, requireRole } from '../middlewares/auth';
import { paginationMiddleware } from '../middlewares/pagination';
import { UserRole } from '@electron-marketplace/types';

const router = Router();

router.use(authenticate, requireRole(UserRole.EMPLOYEE, UserRole.ADMIN));

router.get('/products', paginationMiddleware, employeeController.listProducts);
router.get('/products/:id', employeeController.getProduct);
router.post('/products', employeeController.createProduct);
router.patch('/products/:id', employeeController.updateProduct);
router.delete('/products/:id', employeeController.deleteProduct);

export default router;
