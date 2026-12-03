import { Request, Response } from 'express';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { isCloudinaryConfigured, uploadBufferToCloudinary } from '../config/cloudinary';

export const uploadMedia = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError('No file provided.', 400);
  }

  if (!isCloudinaryConfigured()) {
    throw new AppError(
      'Cloudinary is not configured yet. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to server/.env.',
      503
    );
  }

  const folder = (req.query.folder as string) || 'general';
  const result = await uploadBufferToCloudinary(
    req.file.buffer,
    folder,
    req.file.originalname
  );

  res.status(201).json({
    success: true,
    message: 'File uploaded to Cloudinary.',
    data: { file: result },
  });
});
