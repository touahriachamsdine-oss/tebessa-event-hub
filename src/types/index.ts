
export enum UserRole {
  STUDENT = "Student",
  TEACHER = "Teacher",
  LAB_STAFF = "LabStaff",
  ALUMNI = "Alumni",
  ORGANIZER = "Organizer",
  ENTERPRISE = "Enterprise",
  ADMIN = "Admin",
}

// Add other shared types here as needed
export interface AppUser {
  id: string;
  name: string;
  familyName: string;
  email: string;
  password?: string; 
  role: UserRole;
  faculty?: string; // Made optional
  startupAffiliation?: string; 
  startupId?: string; 
  status: 'active' | 'pending_approval' | 'disabled';
  createdAt: string; // ISO date string
}

export interface Startup {
  id: string;
  name: string;
  founderName: string; 
  founderEmail: string; 
  description: string;
  website?: string;
  photoUrls?: string[]; 
  status: 'pending_approval' | 'approved' | 'rejected';
  submittedAt: string; // ISO date string
}

export type AttendanceStatus = 'checked_in' | 'checked_out';

export interface AttendanceRecord {
  id: string;
  userId: string; // User's email
  eventId: string;
  timestamp: string; // ISO date string
  status: AttendanceStatus;
}

export interface AboutUsContent {
  description: string; 
  imageUrls: string[];
  imageHints: string[]; 
  imageDescriptions: string[]; 
}
