import mongoose, { Document, Schema, Types } from 'mongoose';
import { env } from '../config/env';

export interface IPostMedia {
  url: string;
  publicId?: string;
  resourceType?: string;
  originalFilename?: string;
}

export interface IPost extends Document {
  collegeId: string;
  author: Types.ObjectId;
  content: string;
  tags: string[];
  media: IPostMedia[];
  likes: Types.ObjectId[];
  commentsCount: number;
  isFlagged: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<IPost>(
  {
    collegeId: {
      type: String,
      required: true,
      default: () => env.defaultCollegeId,
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      trim: true,
      maxlength: 2000,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    media: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        resourceType: { type: String, default: 'image' },
        originalFilename: { type: String, default: '' },
      },
    ],
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFlagged: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

postSchema.index({ collegeId: 1, createdAt: -1 });

export const Post = mongoose.model<IPost>('Post', postSchema);
