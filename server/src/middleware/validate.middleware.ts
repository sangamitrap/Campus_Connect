import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../utils/AppError';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const formatted = parsed.error.errors.map((err) => ({
        path: err.path.join('.'),
        message: err.message,
      }));
      return next(new AppError('Validation failed', 400, formatted));
    }
    req.body = parsed.data;
    next();
  };
}
