import { Request, Response, NextFunction } from 'express';
import * as uploadService from '../services/upload.service';
import { AppError } from '../utils/errors';

export async function uploadImage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) throw new AppError(400, 'No file provided');

    const result = await uploadService.processAndUploadImage(
      req.file.buffer,
      req.file.mimetype,
      req.body.folder || 'products',
    );

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function uploadImages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      throw new AppError(400, 'No files provided');
    }

    const results = await Promise.all(
      (req.files as Express.Multer.File[]).map((file) =>
        uploadService.processAndUploadImage(file.buffer, file.mimetype, req.body.folder || 'products'),
      ),
    );

    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
}

export async function uploadDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) throw new AppError(400, 'No file provided');

    const result = await uploadService.processAndUploadDocument(
      req.file.buffer,
      req.file.mimetype,
      req.body.folder || 'documents',
    );

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
