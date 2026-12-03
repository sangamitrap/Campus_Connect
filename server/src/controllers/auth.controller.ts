import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { signToken } from '../utils/jwt';
import { asyncHandler } from '../utils/asyncHandler';

function sanitizeUser(user: InstanceType<typeof User>) {
  const obj = user.toObject();
  delete (obj as { password?: string }).password;
  return obj;
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, role, department, year, designation } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    collegeId: env.defaultCollegeId,
    name,
    email,
    password: hashedPassword,
    role,
    department,
    year: role === 'student' ? year : '',
    designation: role === 'faculty' ? designation : '',
    isVerified: false,
    isActive: true,
  });

  const token = signToken({
    userId: user._id.toString(),
    role: user.role,
    collegeId: user.collegeId,
  });

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Please contact an administrator.', 403);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken({
    userId: user._id.toString(),
    role: user.role,
    collegeId: user.collegeId,
  });

  res.json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  res.json({
    success: true,
    data: { user },
  });
});
