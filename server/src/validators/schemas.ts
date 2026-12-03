import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .refine((val) => val === '' || /^https?:\/\/.+/.test(val), {
    message: 'Must be a valid http/https URL',
  })
  .optional()
  .default('');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  role: z.enum(['student', 'faculty']).default('student'),
  department: z.string().trim().min(2, 'Department is required').max(100),
  year: z.string().trim().max(30).optional().default(''),
  designation: z.string().trim().max(80).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  department: z.string().trim().min(2).max(100).optional(),
  year: z.string().trim().max(30).optional(),
  designation: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(600).optional(),
  skills: z.array(z.string().trim().min(1).max(40)).max(25).optional(),
  techStack: z.array(z.string().trim().min(1).max(40)).max(25).optional(),
  links: z
    .object({
      github: optionalUrl,
      linkedin: optionalUrl,
      portfolio: optionalUrl,
    })
    .optional(),
  avatarUrl: optionalUrl,
});

export const connectionRequestSchema = z.object({
  recipientId: z.string().trim().min(1, 'Recipient ID is required'),
});

export const connectionRespondSchema = z.object({
  action: z.enum(['accepted', 'rejected']),
});

export const projectPositionSchema = z.object({
  title: z.string().trim().min(2).max(80),
  slots: z.number().int().min(1).max(20).default(1),
  description: z.string().trim().max(300).optional().default(''),
});

export const createProjectSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2500),
  category: z.string().trim().max(60).optional().default('Web Development'),
  status: z.enum(['open', 'in_progress', 'completed', 'archived']).optional().default('open'),
  requiredSkills: z.array(z.string().trim().min(1)).max(20).optional().default([]),
  techStack: z.array(z.string().trim().min(1)).max(20).optional().default([]),
  positions: z.array(projectPositionSchema).min(1, 'At least one team position is required').max(10),
  repoUrl: optionalUrl,
  demoUrl: optionalUrl,
});

export const updateProjectSchema = createProjectSchema.partial();

export const applyProjectSchema = z.object({
  positionTitle: z.string().trim().min(2, 'Position title is required').max(80),
  message: z.string().trim().min(5, 'Please include a short note').max(1000),
});

export const reviewApplicationSchema = z.object({
  status: z.enum(['accepted', 'rejected']),
});

export const createPostSchema = z.object({
  content: z.string().trim().min(1, 'Post content is required').max(2000),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).optional().default([]),
  media: z
    .array(
      z.object({
        url: z.string().url(),
        publicId: z.string().optional().default(''),
        resourceType: z.string().optional().default('image'),
        originalFilename: z.string().optional().default(''),
      })
    )
    .max(4)
    .optional()
    .default([]),
});

export const createCommentSchema = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(800),
});

export const createEventSchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().min(10).max(2500),
  eventType: z.enum(['workshop', 'seminar', 'hackathon', 'announcement', 'club_event']).default('workshop'),
  department: z.string().trim().max(80).optional().default('All Departments'),
  venue: z.string().trim().min(2).max(150),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
  registrationLink: optionalUrl,
});

export const updateEventSchema = createEventSchema.partial();

export const createOpportunitySchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().min(10).max(2500),
  opportunityType: z
    .enum(['internship', 'research', 'scholarship', 'job', 'competition', 'announcement'])
    .default('internship'),
  organization: z.string().trim().min(2).max(120),
  location: z.string().trim().max(120).optional().default('On-campus / Remote'),
  deadline: z.string().optional(),
  applyLink: optionalUrl,
  eligibility: z.string().trim().max(300).optional().default(''),
  tags: z.array(z.string().trim().min(1)).max(10).optional().default([]),
});

export const updateOpportunitySchema = createOpportunitySchema.partial();

export const createReportSchema = z.object({
  targetType: z.enum(['post', 'comment', 'project', 'user']),
  targetId: z.string().trim().min(1),
  reason: z.string().trim().min(3).max(200),
  details: z.string().trim().max(1000).optional().default(''),
});

export const resolveReportSchema = z.object({
  action: z.enum(['dismiss', 'remove_content', 'deactivate_user']),
  resolutionNote: z.string().trim().max(500).optional().default(''),
});
