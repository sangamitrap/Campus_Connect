import { Request, Response } from 'express';
import { Report } from '../models/Report';
import { Post } from '../models/Post';
import { Comment } from '../models/Comment';
import { Project } from '../models/Project';
import { asyncHandler } from '../utils/asyncHandler';

export const createReport = asyncHandler(async (req: Request, res: Response) => {
  const { targetType, targetId, reason, details } = req.body;

  const report = await Report.create({
    collegeId: req.user!.collegeId,
    reporter: req.user!.id,
    targetType,
    targetId,
    reason,
    details,
  });

  if (targetType === 'post') {
    await Post.findByIdAndUpdate(targetId, { isFlagged: true });
  } else if (targetType === 'comment') {
    await Comment.findByIdAndUpdate(targetId, { isFlagged: true });
  } else if (targetType === 'project') {
    await Project.findByIdAndUpdate(targetId, { isFlagged: true });
  }

  res.status(201).json({
    success: true,
    message: 'Report submitted for administrator review.',
    data: { report },
  });
});
