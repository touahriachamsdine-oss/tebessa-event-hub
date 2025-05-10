
export enum UserRole {
  STUDENT = "Student",
  TEACHER = "Teacher",
  ADMIN = "Admin", // Kept for internal admin checks, but not for user selection during registration
}

// Add other shared types here as needed
export interface AppUser {
  id: string;
  name: string;
  familyName: string;
  email: string;
  password?: string; // Added password field (should be hashed in a real app)
  role: UserRole;
  faculty: string;
  startupAffiliation?: string;
  status: 'active' | 'pending_approval' | 'disabled';
  createdAt: string; // ISO date string
}

export interface Startup {
  id: string;
  name: string;
  founderName: string; // Name of the person who registered the startup
  founderEmail: string;
  description: string;
  website?: string;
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

