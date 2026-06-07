import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { HttpStatus, NotFoundError } from '../utils/errors';
import * as analyticsService from '../services/analytics.service';

export async function getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const pagination = (req as any).pagination;
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { [pagination.sort]: pagination.order },
        select: { id: true, email: true, firstName: true, lastName: true, role: true, emailVerified: true, isBanned: true, createdAt: true },
      }),
      prisma.user.count(),
    ]);
    res.json({ success: true, data: users, meta: { total, page: pagination.page, limit: pagination.limit, totalPages: Math.ceil(total / pagination.limit) } });
  } catch (error) {
    next(error);
  }
}

export async function banUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await prisma.user.update({
      where: { id: req.params.userId },
      data: { isBanned: true, banReason: req.body.reason },
    });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function unbanUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await prisma.user.update({
      where: { id: req.params.userId },
      data: { isBanned: false, banReason: null },
    });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await prisma.user.update({
      where: { id: req.params.userId },
      data: { role: req.body.role },
    });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function getSellerVerifications(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const verifications = await prisma.sellerVerification.findMany({
      include: { user: { select: { id: true, email: true, firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: verifications });
  } catch (error) {
    next(error);
  }
}

export async function approveSellerVerification(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const verification = await prisma.sellerVerification.update({
      where: { id: req.params.verificationId },
      data: { status: 'APPROVED', verifiedAt: new Date() },
    });
    await prisma.user.update({
      where: { id: verification.userId },
      data: { role: 'SELLER' },
    });
    res.json({ success: true, data: verification });
  } catch (error) {
    next(error);
  }
}

export async function rejectSellerVerification(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const verification = await prisma.sellerVerification.update({
      where: { id: req.params.verificationId },
      data: { status: 'REJECTED', rejectedAt: new Date(), rejectionReason: req.body.reason },
    });
    res.json({ success: true, data: verification });
  } catch (error) {
    next(error);
  }
}

export async function getAllOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const pagination = (req as any).pagination;
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        skip: pagination.skip, take: pagination.limit,
        orderBy: { [pagination.sort]: pagination.order },
        include: { buyer: { select: { id: true, email: true, firstName: true, lastName: true } }, items: true },
      }),
      prisma.order.count(),
    ]);
    res.json({ success: true, data: orders, meta: { total, page: pagination.page, limit: pagination.limit, totalPages: Math.ceil(total / pagination.limit) } });
  } catch (error) {
    next(error);
  }
}

export async function getBanners(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const banners = await prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json({ success: true, data: banners });
  } catch (error) {
    next(error);
  }
}

export async function createBanner(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const banner = await prisma.banner.create({ data: req.body });
    res.status(HttpStatus.CREATED).json({ success: true, data: banner });
  } catch (error) {
    next(error);
  }
}

export async function updateBanner(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const banner = await prisma.banner.update({
      where: { id: req.params.bannerId },
      data: req.body,
    });
    res.json({ success: true, data: banner });
  } catch (error) {
    next(error);
  }
}

export async function deleteBanner(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await prisma.banner.delete({ where: { id: req.params.bannerId } });
    res.status(HttpStatus.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}

export async function getCoupons(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
}

export async function createCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const coupon = await prisma.coupon.create({ data: req.body });
    res.status(HttpStatus.CREATED).json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
}

export async function updateCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const coupon = await prisma.coupon.update({
      where: { id: req.params.couponId },
      data: req.body,
    });
    res.json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
}

export async function deleteCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await prisma.coupon.delete({ where: { id: req.params.couponId } });
    res.status(HttpStatus.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}

export async function getDashboardStats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const stats = await analyticsService.getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
}

export async function getEmployees(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const pagination = (req as any).pagination;
    const [employees, total] = await Promise.all([
      prisma.user.findMany({
        where: { role: 'EMPLOYEE' },
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { [pagination.sort]: pagination.order },
        select: { id: true, email: true, firstName: true, lastName: true, role: true, emailVerified: true, isBanned: true, createdAt: true, _count: { select: { products: true } } },
      }),
      prisma.user.count({ where: { role: 'EMPLOYEE' } }),
    ]);
    res.json({ success: true, data: employees, meta: { total, page: pagination.page, limit: pagination.limit, totalPages: Math.ceil(total / pagination.limit) } });
  } catch (error) {
    next(error);
  }
}

export async function createEmployee(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, firstName, lastName } = req.body;
    const { hashPassword } = await import('../utils/password');
    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { email, passwordHash, firstName, lastName, role: 'EMPLOYEE', emailVerified: true },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, createdAt: true },
    });
    res.status(HttpStatus.CREATED).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function getCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await prisma.category.findMany({
      where: { parentId: null },
      include: { children: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const category = await prisma.category.create({ data: req.body });
    res.status(HttpStatus.CREATED).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const category = await prisma.category.update({
      where: { id: req.params.categoryId },
      data: req.body,
    });
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await prisma.category.delete({ where: { id: req.params.categoryId } });
    res.status(HttpStatus.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}
