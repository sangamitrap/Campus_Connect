import mongoose, { Document, Schema } from 'mongoose';
import { env } from '../config/env';

export type UserRole = 'student' | 'faculty' | 'admin';

export interface IUser extends Document {
  collegeId: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isVerified: boolean;
  isActive: boolean;
  avatar?: {
    url: string;
    publicId?: string;
  };
  department: string;
  year?: string;
  designation?: string;
  bio?: string;
  skills: string[];
  techStack: string[];
  links: {
    github?: string;
    linkedin?: string;
    portfolio?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    collegeId: {
      type: String,
      required: true,
      default: () => env.defaultCollegeId,
      index: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'faculty', 'admin'],
      default: 'student',
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    avatar: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      index: true,
    },
    year: {
      type: String,
      trim: true,
      default: '',
    },
    designation: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
      index: true,
    },
    techStack: {
      type: [String],
      default: [],
    },
    links: {
      github: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      portfolio: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

userSchema.index({ collegeId: 1, role: 1, isActive: 1 });
userSchema.index({ name: 'text', department: 'text', skills: 'text', techStack: 'text' });

export const User = mongoose.model<IUser>('User', userSchema);
