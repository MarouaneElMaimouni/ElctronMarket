import { Request, Response, NextFunction } from 'express';
import * as userService from '../services/user.service';
import { updateProfileSchema, addressSchema, addressUpdateSchema, sellerVerificationSchema } from '../validators/user.validator';
import { HttpStatus } from '../utils/errors';

export async function getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const profile = await userService.getProfile(userId);
    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = updateProfileSchema.parse(req.body);
    const profile = await userService.updateProfile(userId, data);
    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
}

export async function getAddresses(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const addresses = await userService.getAddresses(userId);
    res.json({ success: true, data: addresses });
  } catch (error) {
    next(error);
  }
}

export async function createAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = addressSchema.parse(req.body);
    const address = await userService.createAddress(userId, data);
    res.status(HttpStatus.CREATED).json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
}

export async function updateAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = addressUpdateSchema.parse(req.body);
    const address = await userService.updateAddress(userId, req.params.addressId, data);
    res.json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
}

export async function deleteAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    await userService.deleteAddress(userId, req.params.addressId);
    res.status(HttpStatus.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}

export async function submitSellerVerification(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const data = sellerVerificationSchema.parse(req.body);
    const verification = await userService.submitSellerVerification(userId, data);
    res.status(HttpStatus.CREATED).json({ success: true, data: verification });
  } catch (error) {
    next(error);
  }
}

export async function getVerificationStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const status = await userService.getVerificationStatus(userId);
    res.json({ success: true, data: status });
  } catch (error) {
    next(error);
  }
}

export async function getUserStats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user.userId;
    const stats = await userService.getUserStats(userId);
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
}
