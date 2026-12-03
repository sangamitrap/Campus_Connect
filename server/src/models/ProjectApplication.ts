import mongoose, { Document, Schema, Types } from 'mongoose';
import { env } from '../config/env';

export type ApplicationStatus = 'pending' | 'accepted' | 'rejected';

export interface IProjectApplication extends Document {
  collegeId: string;
  project: Types.ObjectId;
  applicant: Types.ObjectId;
  positionTitle: string;
  message: string;
  status: ApplicationStatus;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const projectApplicationSchema = new Schema<IProjectApplication>(
  {
    collegeId: {
      type: String,
      required: true,
      default: () => env.defaultCollegeId,
      index: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    applicant: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    positionTitle: {
      type: String,
      required: [true, 'Position title is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Application message is required'],
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
      index: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

projectApplicationSchema.index({ project: 1, applicant: 1 }, { unique: true });
projectApplicationSchema.index({ applicant: 1, status: 1 });

export const ProjectApplication = mongoose.model<IProjectApplication>(
  'ProjectApplication',
  projectApplicationSchema
);
