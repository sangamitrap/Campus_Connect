import { Request, Response } from 'express';
import { Connection } from '../models/Connection';
import { User } from '../models/User';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { createNotification } from '../services/notification.service';

export const listConnections = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;

  const connections = await Connection.find({
    collegeId: req.user!.collegeId,
    $or: [{ requester: userId }, { recipient: userId }],
  })
    .populate('requester', 'name email role department year designation avatar skills isVerified')
    .populate('recipient', 'name email role department year designation avatar skills isVerified')
    .sort({ updatedAt: -1 });

  res.json({
    success: true,
    data: { connections },
  });
});

export const sendConnectionRequest = asyncHandler(async (req: Request, res: Response) => {
  const { recipientId } = req.body;
  const requesterId = req.user!.id;

  if (recipientId === requesterId) {
    throw new AppError('You cannot send a connection request to yourself.', 400);
  }

  const recipient = await User.findOne({
    _id: recipientId,
    collegeId: req.user!.collegeId,
    isActive: true,
  });
  if (!recipient) {
    throw new AppError('Recipient user not found.', 404);
  }

  const existing = await Connection.findOne({
    $or: [
      { requester: requesterId, recipient: recipientId },
      { requester: recipientId, recipient: requesterId },
    ],
  });

  if (existing) {
    if (existing.status === 'accepted') {
      throw new AppError('You are already connected with this user.', 409);
    }
    if (existing.status === 'pending') {
      throw new AppError('A connection request is already pending.', 409);
    }
    existing.requester = recipient._id === existing.requester ? existing.requester : (requesterId as unknown as typeof existing.requester);
    existing.recipient = recipient._id;
    existing.status = 'pending';
    await existing.save();

    await createNotification({
      collegeId: req.user!.collegeId,
      recipientId: recipient._id,
      senderId: requesterId,
      type: 'connection_request',
      title: 'New Connection Request',
      message: `${req.user!.name} sent you a connection request.`,
      link: '/discover',
    });

    return res.status(201).json({
      success: true,
      message: 'Connection request sent.',
      data: { connection: existing },
    });
  }

  const connection = await Connection.create({
    collegeId: req.user!.collegeId,
    requester: requesterId,
    recipient: recipientId,
    status: 'pending',
  });

  await createNotification({
    collegeId: req.user!.collegeId,
    recipientId,
    senderId: requesterId,
    type: 'connection_request',
    title: 'New Connection Request',
    message: `${req.user!.name} wants to connect with you.`,
    link: '/discover',
  });

  res.status(201).json({
    success: true,
    message: 'Connection request sent.',
    data: { connection },
  });
});

export const respondToConnectionRequest = asyncHandler(async (req: Request, res: Response) => {
  const { action } = req.body as { action: 'accepted' | 'rejected' };

  const connection = await Connection.findById(req.params.id);
  if (!connection) {
    throw new AppError('Connection request not found.', 404);
  }

  if (connection.recipient.toString() !== req.user!.id) {
    throw new AppError('Only the recipient can respond to this connection request.', 403);
  }

  if (connection.status !== 'pending') {
    throw new AppError('This connection request has already been handled.', 400);
  }

  connection.status = action;
  await connection.save();

  if (action === 'accepted') {
    await createNotification({
      collegeId: req.user!.collegeId,
      recipientId: connection.requester,
      senderId: req.user!.id,
      type: 'connection_accepted',
      title: 'Connection Accepted',
      message: `${req.user!.name} accepted your connection request.`,
      link: '/discover',
    });
  }

  res.json({
    success: true,
    message: `Connection request ${action}.`,
    data: { connection },
  });
});

export const removeConnection = asyncHandler(async (req: Request, res: Response) => {
  const connection = await Connection.findById(req.params.id);
  if (!connection) {
    throw new AppError('Connection not found.', 404);
  }

  const isParticipant =
    connection.requester.toString() === req.user!.id ||
    connection.recipient.toString() === req.user!.id;

  if (!isParticipant) {
    throw new AppError('You are not authorized to remove this connection.', 403);
  }

  await connection.deleteOne();

  res.json({
    success: true,
    message: 'Connection removed.',
  });
});
