import { Request, Response, NextFunction } from 'express';
import * as messageService from '../services/message.service';
import { sendMessageSchema } from '../validators/message.validator';
import { HttpStatus } from '../utils/errors';

export async function getConversations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const pagination = (req as any).pagination;
    const result = await messageService.getConversations(userId, pagination);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function getConversationMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const pagination = (req as any).pagination;
    const result = await messageService.getConversationMessages(req.params.conversationId, userId, pagination);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = sendMessageSchema.parse(req.body);
    const message = await messageService.sendMessage(userId, data);
    res.status(HttpStatus.CREATED).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
}

export async function markAsRead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    await messageService.markAsRead(req.params.conversationId, userId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function archiveConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    await messageService.archiveConversation(req.params.conversationId, userId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
