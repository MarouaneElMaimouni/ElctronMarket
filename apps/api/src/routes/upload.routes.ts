import { Router } from 'express';
import * as uploadController from '../controllers/upload.controller';
import { authenticate } from '../middlewares/auth';
import { uploadSingle, uploadMultiple } from '../middlewares/upload';

const router = Router();

router.post('/image', authenticate, uploadSingle, uploadController.uploadImage);
router.post('/images', authenticate, uploadMultiple, uploadController.uploadImages);
router.post('/document', authenticate, uploadSingle, uploadController.uploadDocument);

export default router;
