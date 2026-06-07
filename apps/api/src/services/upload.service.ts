import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';

interface UploadResult {
  url: string;
  thumbnail?: string;
  key: string;
  size: number;
  mimetype: string;
}

export async function processAndUploadImage(
  buffer: Buffer,
  mimetype: string,
  folder: string = 'products',
): Promise<UploadResult> {
  const ext = mimetype.split('/')[1] || 'jpeg';
  const key = `${folder}/${uuidv4()}.${ext}`;

  let processedBuffer = buffer;
  let thumbnailBuffer: Buffer | null = null;

  if (mimetype.startsWith('image/') && mimetype !== 'image/gif') {
    processedBuffer = await sharp(buffer)
      .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
      .toFormat(ext === 'png' ? 'png' : 'jpeg', { quality: 85 })
      .toBuffer();

    thumbnailBuffer = await sharp(buffer)
      .resize(400, 400, { fit: 'cover' })
      .toFormat('webp', { quality: 75 })
      .toBuffer();
  }

  const result: UploadResult = {
    url: `https://storage.example.com/${key}`,
    key,
    size: processedBuffer.length,
    mimetype,
  };

  if (thumbnailBuffer) {
    const thumbKey = `${folder}/thumb_${uuidv4()}.webp`;
    result.thumbnail = `https://storage.example.com/${thumbKey}`;
  }

  return result;
}

export async function processAndUploadDocument(
  buffer: Buffer,
  mimetype: string,
  folder: string = 'documents',
): Promise<UploadResult> {
  const ext = mimetype.split('/')[1] || 'pdf';
  const key = `${folder}/${uuidv4()}.${ext}`;

  return {
    url: `https://storage.example.com/${key}`,
    key,
    size: buffer.length,
    mimetype,
  };
}

export async function deleteFile(key: string): Promise<void> {
  try {
    logger.info(`Deleting file: ${key}`);
  } catch (error) {
    logger.error('Failed to delete file:', error);
    throw new AppError(500, 'Failed to delete file');
  }
}
