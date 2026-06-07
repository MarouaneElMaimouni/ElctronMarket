import { Router } from 'express';
import * as messageController from '../controllers/message.controller';
import { authenticate } from '../middlewares/auth';
import { paginationMiddleware } from '../middlewares/pagination';

const router = Router();

router.get('/conversations', authenticate, paginationMiddleware, messageController.getConversations);
router.get('/conversations/:conversationId', authenticate, paginationMiddleware, messageController.getConversationMessages);
router.post('/conversations/:conversationId/read', authenticate, messageController.markAsRead);
router.post('/conversations/:conversationId/archive', authenticate, messageController.archiveConversation);
router.post('/send', authenticate, messageController.sendMessage);

export default router;
