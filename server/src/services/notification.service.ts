import { Types } from 'mongoose';
import { Notification, NotificationType } from '../models/Notification';
import { emitToUser } from '../config/socket';

interface CreateNotificationInput {
  collegeId: string;
  recipientId: string | Types.ObjectId;
  senderId?: string | Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  metadata?: Record<string, unknown>;
}

export async function createNotification(input: CreateNotificationInput) {
  const recipientStr = input.recipientId.toString();
  const senderStr = input.senderId?.toString();

  if (senderStr && senderStr === recipientStr) {
    return null;
  }

  const notification = await Notification.create({
    collegeId: input.collegeId,
    recipient: input.recipientId,
    sender: input.senderId,
    type: input.type,
    title: input.title,
    message: input.message,
    link: input.link || '',
    metadata: input.metadata,
  });

  const populated = await notification.populate('sender', 'name avatar role department');
  emitToUser(recipientStr, 'notification:new', populated);
  return populated;
}
