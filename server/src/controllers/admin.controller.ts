import { Request, Response } from 'express';
import { User, UserRole } from '../models/User';
import { Project } from '../models/Project';
import { Post } from '../models/Post';
import { Comment } from '../models/Comment';
import { Event } from '../models/Event';
import { Opportunity } from '../models/Opportunity';
import { Report } from '../models/Report';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { createNotification } from '../services/notification.service';

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const collegeId = req.user!.collegeId;

  const [
    totalUsers,
    studentsCount,
    facultyCount,
    adminsCount,
    pendingVerifications,
    totalProjects,
    totalPosts,
    totalEvents,
    totalOpportunities,
    pendingReports,
  ] = await Promise.all([
    User.countDocuments({ collegeId }),
    User.countDocuments({ collegeId, role: 'student' }),
    User.countDocuments({ collegeId, role: 'faculty' }),
    User.countDocuments({ collegeId, role: 'admin' }),
    User.countDocuments({ collegeId, isVerified: false, isActive: true }),
    Project.countDocuments({ collegeId }),
    Post.countDocuments({ collegeId }),
    Event.countDocuments({ collegeId }),
    Opportunity.countDocuments({ collegeId }),
    Report.countDocuments({ collegeId, status: 'pending' }),
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalUsers,
        studentsCount,
        facultyCount,
        adminsCount,
        pendingVerifications,
        totalProjects,
        totalPosts,
        totalEvents,
        totalOpportunities,
        pendingReports,
      },
    },
  });
});

export const listAdminUsers = asyncHandler(async (req: Request, res: Response) => {
  const { role = '', verified = '', search = '' } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {
    collegeId: req.user!.collegeId,
  };
  if (role && ['student', 'faculty', 'admin'].includes(role)) filter.role = role;
  if (verified === 'true') filter.isVerified = true;
  if (verified === 'false') filter.isVerified = false;
  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$or = [{ name: regex }, { email: regex }, { department: regex }];
  }

  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({
    success: true,
    data: { users },
  });
});

export const verifyUser = asyncHandler(async (req: Request, res: Response) => {
  const { isVerified } = req.body as { isVerified?: boolean };
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  user.isVerified = isVerified !== undefined ? isVerified : !user.isVerified;
  await user.save();

  if (user.isVerified) {
    await createNotification({
      collegeId: req.user!.collegeId,
      recipientId: user._id,
      senderId: req.user!.id,
      type: 'account_verified',
      title: 'Account Verified',
      message: 'Your CampusConnect account has been verified by an administrator.',
      link: '/profile',
    });
  }

  res.json({
    success: true,
    message: `User ${user.isVerified ? 'verified' : 'unverified'}.`,
    data: { user },
  });
});

export const toggleUserActive = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (user._id.toString() === req.user!.id) {
    throw new AppError('You cannot deactivate your own admin account.', 400);
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'}.`,
    data: { user },
  });
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.body as { role: UserRole };
  if (!['student', 'faculty', 'admin'].includes(role)) {
    throw new AppError('Invalid role specified.', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (user._id.toString() === req.user!.id && role !== 'admin') {
    throw new AppError('You cannot remove your own admin role.', 400);
  }

  user.role = role;
  await user.save();

  res.json({
    success: true,
    message: `User role updated to ${role}.`,
    data: { user },
  });
});

export const listReports = asyncHandler(async (req: Request, res: Response) => {
  const { status = 'pending' } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {
    collegeId: req.user!.collegeId,
  };
  if (status && ['pending', 'resolved', 'dismissed'].includes(status)) {
    filter.status = status;
  }

  const reports = await Report.find(filter)
    .populate('reporter', 'name email role department')
    .populate('reviewedBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({
    success: true,
    data: { reports },
  });
});

export const resolveReport = asyncHandler(async (req: Request, res: Response) => {
  const { action, resolutionNote } = req.body as {
    action: 'dismiss' | 'remove_content' | 'deactivate_user';
    resolutionNote?: string;
  };

  const report = await Report.findById(req.params.id);
  if (!report) {
    throw new AppError('Report not found.', 404);
  }

  if (action === 'dismiss') {
    report.status = 'dismissed';
    if (report.targetType === 'post') {
      await Post.findByIdAndUpdate(report.targetId, { isFlagged: false });
    } else if (report.targetType === 'comment') {
      await Comment.findByIdAndUpdate(report.targetId, { isFlagged: false });
    } else if (report.targetType === 'project') {
      await Project.findByIdAndUpdate(report.targetId, { isFlagged: false });
    }
  } else if (action === 'remove_content') {
    report.status = 'resolved';
    if (report.targetType === 'post') {
      await Comment.deleteMany({ post: report.targetId });
      await Post.findByIdAndDelete(report.targetId);
    } else if (report.targetType === 'comment') {
      const comment = await Comment.findById(report.targetId);
      if (comment) {
        await Post.findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } });
        await comment.deleteOne();
      }
    } else if (report.targetType === 'project') {
      await Project.findByIdAndDelete(report.targetId);
    }
  } else if (action === 'deactivate_user') {
    report.status = 'resolved';
    if (report.targetType === 'user') {
      await User.findByIdAndUpdate(report.targetId, { isActive: false });
    }
  }

  report.reviewedBy = req.user!.id as unknown as typeof report.reviewedBy;
  report.resolutionNote = resolutionNote || '';
  report.reviewedAt = new Date();
  await report.save();

  res.json({
    success: true,
    message: `Report ${report.status}.`,
    data: { report },
  });
});
