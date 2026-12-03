export type UserRole = 'student' | 'faculty' | 'admin';

export interface User {
  _id: string;
  collegeId: string;
  name: string;
  email: string;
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
  connection?: {
    id: string;
    status: 'pending' | 'accepted' | 'rejected';
    direction: 'sent' | 'received';
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface Connection {
  _id: string;
  requester: User;
  recipient: User;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface ProjectPosition {
  _id?: string;
  title: string;
  slots: number;
  filled: number;
  description?: string;
}

export interface ProjectTeamMember {
  _id?: string;
  user: User;
  role: string;
  joinedAt: string;
}

export interface Project {
  _id: string;
  owner: User;
  title: string;
  description: string;
  category: string;
  status: 'open' | 'in_progress' | 'completed' | 'archived';
  requiredSkills: string[];
  techStack: string[];
  positions: ProjectPosition[];
  teamMembers: ProjectTeamMember[];
  repoUrl?: string;
  demoUrl?: string;
  isFlagged: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectApplication {
  _id: string;
  project: Project;
  applicant: User;
  positionTitle: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  reviewedAt?: string;
  createdAt: string;
}

export interface PostMedia {
  url: string;
  publicId?: string;
  resourceType?: string;
  originalFilename?: string;
}

export interface Post {
  _id: string;
  author: User;
  content: string;
  tags: string[];
  media: PostMedia[];
  likes: string[];
  commentsCount: number;
  isFlagged: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  post: string;
  author: User;
  content: string;
  createdAt: string;
}

export interface CampusEvent {
  _id: string;
  organizer: User;
  title: string;
  description: string;
  eventType: 'workshop' | 'seminar' | 'hackathon' | 'announcement' | 'club_event';
  department?: string;
  venue: string;
  startDate: string;
  endDate?: string;
  registrationLink?: string;
  attendees: string[];
  createdAt: string;
}

export interface Opportunity {
  _id: string;
  postedBy: User;
  title: string;
  description: string;
  opportunityType: 'internship' | 'research' | 'scholarship' | 'job' | 'competition' | 'announcement';
  organization: string;
  location: string;
  deadline?: string;
  applyLink?: string;
  eligibility?: string;
  tags: string[];
  interestedUsers: string[];
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  recipient: string;
  sender?: User;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ReportItem {
  _id: string;
  reporter: User;
  targetType: 'post' | 'comment' | 'project' | 'user';
  targetId: string;
  reason: string;
  details?: string;
  status: 'pending' | 'resolved' | 'dismissed';
  reviewedBy?: User;
  resolutionNote?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  studentsCount: number;
  facultyCount: number;
  adminsCount: number;
  pendingVerifications: number;
  totalProjects: number;
  totalPosts: number;
  totalEvents: number;
  totalOpportunities: number;
  pendingReports: number;
}
