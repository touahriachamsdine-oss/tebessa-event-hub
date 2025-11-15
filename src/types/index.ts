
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
  academicYear?: 'first' | 'second' | 'third';
  dob?: string; // Date of Birth
  pob?: string; // Place of Birth
  registrationNumber?: string;
  rank?: string;
  specialization?: string;
  startupAffiliation?: string; 
  startupId?: string; 
  status: 'active' | 'pending_approval' | 'disabled';
  createdAt: string; // ISO date string
  isMuted?: boolean; // Added for mute functionality
}

export interface Startup {
  id: string;
  name: string;
  description: string;
  website?: string;
  photoUrls?: string[];
  status: 'pending_approval' | 'approved' | 'rejected';
  submittedAt: string; // ISO date string
  studentIds: string[]; // List of student member emails
  teacherIds: string[]; // List of teacher member emails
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

export type ContractStatus = 
  | 'pending_enterprise_fill'
  | 'pending_student_acceptance'
  | 'active'
  | 'payment_pending'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export interface Contract {
    id: string;
    studentId: string; // email
    enterpriseId: string; // email
    studentName: string;
    enterpriseName: string;
    title: string; // Initial request title
    requestDetails: string; // Initial request details from student
    contractDetails?: string; // Filled in by enterprise
    price?: number; // Filled in by enterprise
    status: ContractStatus;
    createdAt: string; // ISO string
    updatedAt: string; // ISO string
    studentAgreedAt?: string; // ISO string timestamp of acceptance
    enterpriseAgreedAt?: string; // ISO string timestamp of acceptance
    studentPaymentConfirmedAt?: string;
    enterprisePaymentConfirmedAt?: string;
    rejectionReason?: string; // Optional reason for rejection
}

export type OfferType = 'request' | 'service';

export interface Offer {
    id: string;
    type: OfferType;
    title: string;
    description: string;
    price: number;
    authorId: string; // User's email
    authorName: string;
    authorRole: UserRole;
    authorFaculty?: string;
    authorAffiliation?: string; // Startup or Enterprise name
    photoUrls?: string[];
    createdAt: string; // ISO Date String
}

export interface Registration {
  id: string;
  userId: string; // user's email
  eventId: string;
  createdAt: string; // ISO date string
}

export interface Notification {
  id: string;
  userId: string; // user's email or 'admins' for all admins
  message: string;
  href: string;
  isRead: boolean;
  timestamp: string; // ISO date string
}


// Export Chat types from the main index
export type { ChatMessage, ChatRoom } from './chat';
export type { CertificateData, StudentInfo, SupervisorInfo } from './certificate';
export type { Invitation } from './invitations';

    