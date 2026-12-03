import mongoose, { Document, Schema, Types } from 'mongoose';
import { env } from '../config/env';

export interface IProjectPosition {
  title: string;
  slots: number;
  filled: number;
  description?: string;
}

export interface ITeamMember {
  user: Types.ObjectId;
  role: string;
  joinedAt: Date;
}

export interface IProject extends Document {
  collegeId: string;
  owner: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  status: 'open' | 'in_progress' | 'completed' | 'archived';
  requiredSkills: string[];
  techStack: string[];
  positions: IProjectPosition[];
  teamMembers: ITeamMember[];
  repoUrl?: string;
  demoUrl?: string;
  coverImage?: {
    url: string;
    publicId?: string;
  };
  isFlagged: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    collegeId: {
      type: String,
      required: true,
      default: () => env.defaultCollegeId,
      index: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: 2500,
    },
    category: {
      type: String,
      trim: true,
      default: 'Web Development',
      index: true,
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'completed', 'archived'],
      default: 'open',
      index: true,
    },
    requiredSkills: {
      type: [String],
      default: [],
      index: true,
    },
    techStack: {
      type: [String],
      default: [],
    },
    positions: [
      {
        title: { type: String, required: true, trim: true },
        slots: { type: Number, required: true, min: 1, default: 1 },
        filled: { type: Number, default: 0, min: 0 },
        description: { type: String, trim: true, default: '' },
      },
    ],
    teamMembers: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        role: { type: String, required: true, trim: true },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    repoUrl: { type: String, trim: true, default: '' },
    demoUrl: { type: String, trim: true, default: '' },
    coverImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    isFlagged: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

projectSchema.index({ collegeId: 1, status: 1, createdAt: -1 });
projectSchema.index({ title: 'text', description: 'text', requiredSkills: 'text', techStack: 'text' });

export const Project = mongoose.model<IProject>('Project', projectSchema);
