import { Request, Response, NextFunction } from 'express';
import * as searchService from '../services/search.service';
import prisma from '../config/database';

export async function search(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = (req.query.q as string) || '';
    const pagination = (req as any).pagination;
    const filters: any = {};

    if (req.query.categoryId) filters.categoryId = req.query.categoryId;
    if (req.query.brand) filters.brand = req.query.brand;
    if (req.query.condition) filters.condition = req.query.condition;
    if (req.query.minPrice) filters.minPrice = Number(req.query.minPrice);
    if (req.query.maxPrice) filters.maxPrice = Number(req.query.maxPrice);

    const result = await searchService.searchProducts(query, filters, pagination);

    const userId = (req as any).user?.userId;
    if (userId && query) {
      searchService.logSearchHistory(userId, query, filters, result.meta.total).catch(() => {});
    }

    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function autocomplete(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = (req.query.q as string) || '';
    const suggestions = await searchService.getAutocompleteSuggestions(query);
    res.json({ success: true, data: suggestions });
  } catch (error) {
    next(error);
  }
}

export async function getSearchHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const history = await prisma!.searchHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
}
