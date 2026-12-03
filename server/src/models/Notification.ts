import mongoose, { Document, Schema, Types } from 'mongoose';
import { env } from '../config/env';

export type NotificationType =
  | 'connection_request'
  | 'connection_accepted'
  | 'project_application'
  | 'application_status'
  | 'post_like'
  | 'post_comment'
  | 'event_published'
  | 'opportunity_published'
  | 'account_verified'
  | 'moderation';

export interface INotification extends Document {
  collegeId: string;
  recipient: Types.ObjectId;
  sender?: Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    collegeId: {
      type: String,
      required: true,
      default: () => env.defaultCollegeId,
      index: true,
    },
    recipient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    type: {
      type: String,
      enum: [
        'connection_request',
        'connection_accepted',
        'project_application',
        'application_status',
        'post_like',
        'post_comment',
        'event_published',
        'opportunity_published',
        'account_verified',
        'moderation',
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    link: {
      type: String,
      trim: true,
      default: '',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
