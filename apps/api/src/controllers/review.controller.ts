import { Request, Response, NextFunction } from 'express';
import * as reviewService from '../services/review.service';
import { createReviewSchema, updateReviewSchema, reviewVoteSchema, moderateReviewSchema, sellerResponseSchema } from '../validators/review.validator';
import { HttpStatus } from '../utils/errors';

export async function createReview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = createReviewSchema.parse(req.body);
    const review = await reviewService.createReview(userId, data);
    res.status(HttpStatus.CREATED).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

export async function getProductReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const pagination = (req as any).pagination;
    const result = await reviewService.getProductReviews(req.params.productId, pagination);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function getReviewStats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const stats = await reviewService.getReviewStats(req.params.productId);
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
}

export async function voteReview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = reviewVoteSchema.parse(req.body);
    await reviewService.voteReview(req.params.reviewId, userId, data.helpful);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function moderateReview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = moderateReviewSchema.parse(req.body);
    const review = await reviewService.moderateReview(req.params.reviewId, data.status, data.moderatorNote);
    res.json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

export async function sellerRespond(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = sellerResponseSchema.parse(req.body);
    const review = await reviewService.sellerRespond(req.params.reviewId, userId, data.response);
    res.json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}
