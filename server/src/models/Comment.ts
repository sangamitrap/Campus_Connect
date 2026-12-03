import mongoose, { Document, Schema, Types } from 'mongoose';
import { env } from '../config/env';

export interface IComment extends Document {
  collegeId: string;
  post: Types.ObjectId;
  author: Types.ObjectId;
  content: string;
  isFlagged: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    collegeId: {
      type: String,
      required: true,
      default: () => env.defaultCollegeId,
      index: true,
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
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
      required: [true, 'Comment content is required'],
      trim: true,
      maxlength: 800,
    },
    isFlagged: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

commentSchema.index({ post: 1, createdAt: 1 });

export const Comment = mongoose.model<IComment>('Comment', commentSchema);
