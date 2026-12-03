import mongoose, { Document, Schema, Types } from 'mongoose';
import { env } from '../config/env';

export interface IOpportunity extends Document {
  collegeId: string;
  postedBy: Types.ObjectId;
  title: string;
  description: string;
  opportunityType: 'internship' | 'research' | 'scholarship' | 'job' | 'competition' | 'announcement';
  organization: string;
  location: string;
  deadline?: Date;
  applyLink?: string;
  eligibility?: string;
  tags: string[];
  attachment?: {
    url: string;
    publicId?: string;
    originalFilename?: string;
  };
  interestedUsers: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const opportunitySchema = new Schema<IOpportunity>(
  {
    collegeId: {
      type: String,
      required: true,
      default: () => env.defaultCollegeId,
      index: true,
    },
    postedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Opportunity title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, 'Opportunity description is required'],
      trim: true,
      maxlength: 2500,
    },
    opportunityType: {
      type: String,
      enum: ['internship', 'research', 'scholarship', 'job', 'competition', 'announcement'],
      default: 'internship',
      index: true,
    },
    organization: {
      type: String,
      required: [true, 'Organization is required'],
      trim: true,
    },
    location: {
      type: String,
      trim: true,
      default: 'On-campus / Remote',
    },
    deadline: {
      type: Date,
      index: true,
    },
    applyLink: {
      type: String,
      trim: true,
      default: '',
    },
    eligibility: {
      type: String,
      trim: true,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    attachment: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      originalFilename: { type: String, default: '' },
    },
    interestedUsers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

opportunitySchema.index({ collegeId: 1, createdAt: -1 });

export const Opportunity = mongoose.model<IOpportunity>('Opportunity', opportunitySchema);
