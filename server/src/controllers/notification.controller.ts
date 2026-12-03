import { Request, Response } from 'express';
import { Notification } from '../models/Notification';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const notifications = await Notification.find({
    recipient: req.user!.id,
    collegeId: req.user!.collegeId,
  })
    .populate('sender', 'name avatar role department')
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    recipient: req.user!.id,
    collegeId: req.user!.collegeId,
    isRead: false,
  });

  res.json({
    success: true,
    data: { notifications, unreadCount },
  });
});

export const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user!.id },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  res.json({
    success: true,
    data: { notification },
  });
});

export const markAllAsRead = asyncHandler(async (req: Request, res: Response) => {
  await Notification.updateMany(
    { recipient: req.user!.id, isRead: false },
    { isRead: true }
  );

  res.json({
    success: true,
    message: 'All notifications marked as read.',
  });
});
