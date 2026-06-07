import { Router } from 'express';
import * as searchController from '../controllers/search.controller';
import { optionalAuth } from '../middlewares/auth';
import { paginationMiddleware } from '../middlewares/pagination';

const router = Router();

router.get('/', optionalAuth, paginationMiddleware, searchController.search);
router.get('/autocomplete', searchController.autocomplete);
router.get('/history', optionalAuth, searchController.getSearchHistory);

export default router;
