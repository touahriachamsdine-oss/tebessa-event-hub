
export enum UserRole {
  STUDENT = "Student",
  TEACHER = "Teacher",
  LAB_STAFF = "LabStaff",
  ALUMNI = "Alumni",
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
  startupAffiliation?: string; // Name of the startup
  startupId?: string; // Optional: Link to Startup.id for more robust relationship
  status: 'active' | 'pending_approval' | 'disabled';
  createdAt: string; // ISO date string
}

export interface Startup {
  id: string;
  name: string;
  founderName: string; // Name of the person who registered the startup
  founderEmail: string; // Email of the person who registered
  description: string;
  website?: string;
  photoUrls?: string[]; // Array of URLs for startup photos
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
  description: string; // Main page description
  imageUrls: string[];
  imageHints: string[]; // For data-ai-hint attribute
  imageDescriptions: string[]; // For public display next to/below the image
}
