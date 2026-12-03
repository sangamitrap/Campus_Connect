import mongoose, { Document, Schema, Types } from 'mongoose';
import { env } from '../config/env';

export type ReportTargetType = 'post' | 'comment' | 'project' | 'user';
export type ReportStatus = 'pending' | 'resolved' | 'dismissed';

export interface IReport extends Document {
  collegeId: string;
  reporter: Types.ObjectId;
  targetType: ReportTargetType;
  targetId: Types.ObjectId;
  reason: string;
  details?: string;
  status: ReportStatus;
  reviewedBy?: Types.ObjectId;
  resolutionNote?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    collegeId: {
      type: String,
      required: true,
      default: () => env.defaultCollegeId,
      index: true,
    },
    reporter: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ['post', 'comment', 'project', 'user'],
      required: true,
      index: true,
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    reason: {
      type: String,
      required: [true, 'Report reason is required'],
      trim: true,
      maxlength: 200,
    },
    details: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'resolved', 'dismissed'],
      default: 'pending',
      index: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    resolutionNote: {
      type: String,
      trim: true,
      default: '',
    },
    reviewedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

reportSchema.index({ collegeId: 1, status: 1, createdAt: -1 });

export const Report = mongoose.model<IReport>('Report', reportSchema);
