import { NextFunction, Request, Response } from 'express';
import { User, UserRole } from '../models/User';
import { AppError } from '../utils/AppError';
import { verifyToken } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: UserRole;
        collegeId: string;
        name: string;
        email: string;
        isVerified: boolean;
        isActive: boolean;
      };
    }
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required. Please log in.', 401));
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select(
      'name email role collegeId isVerified isActive'
    );

    if (!user) {
      return next(new AppError('User account no longer exists.', 401));
    }

    if (!user.isActive) {
      return next(new AppError('Your account has been deactivated. Contact an administrator.', 403));
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      collegeId: user.collegeId,
      name: user.name,
      email: user.email,
      isVerified: user.isVerified,
      isActive: user.isActive,
    };
    next();
  } catch {
    next(new AppError('Invalid or expired authentication token.', 401));
  }
}

export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    next();
  };
}
