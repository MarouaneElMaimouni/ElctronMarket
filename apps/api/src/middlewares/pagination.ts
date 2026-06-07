import { Request, Response, NextFunction } from 'express';
import { PaginationParams } from '@electron-marketplace/types';

export function paginationMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(Math.max(1, parseInt(req.query.limit as string) || 20), 100);
  const sort = (req.query.sort as string) || 'createdAt';
  const order = (req.query.order as 'asc' | 'desc') || 'desc';

  const pagination: PaginationParams & { skip: number } = {
    page,
    limit,
    sort,
    order,
    skip: (page - 1) * limit,
  };

  (req as any).pagination = pagination;
  next();
}
