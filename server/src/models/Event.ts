import mongoose, { Document, Schema, Types } from 'mongoose';
import { env } from '../config/env';

export interface IEvent extends Document {
  collegeId: string;
  organizer: Types.ObjectId;
  title: string;
  description: string;
  eventType: 'workshop' | 'seminar' | 'hackathon' | 'announcement' | 'club_event';
  department?: string;
  venue: string;
  startDate: Date;
  endDate?: Date;
  registrationLink?: string;
  banner?: {
    url: string;
    publicId?: string;
  };
  attendees: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    collegeId: {
      type: String,
      required: true,
      default: () => env.defaultCollegeId,
      index: true,
    },
    organizer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      maxlength: 2500,
    },
    eventType: {
      type: String,
      enum: ['workshop', 'seminar', 'hackathon', 'announcement', 'club_event'],
      default: 'workshop',
      index: true,
    },
    department: {
      type: String,
      trim: true,
      default: 'All Departments',
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
      index: true,
    },
    endDate: {
      type: Date,
    },
    registrationLink: {
      type: String,
      trim: true,
      default: '',
    },
    banner: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    attendees: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

eventSchema.index({ collegeId: 1, startDate: 1 });

export const Event = mongoose.model<IEvent>('Event', eventSchema);
