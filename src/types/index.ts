
export enum UserRole {
  STUDENT = "Student",
  TEACHER = "Teacher",
  LAB_STAFF = "LabStaff",
  ALUMNI = "Alumni",
  ORGANIZER = "Organizer",
  ENTERPRISE = "Enterprise",
  ADMIN = "Admin",
  DEPARTMENT_CHIEF = "DepartmentChief",
  FACULTY_HEADMASTER = "FacultyHeadmaster",
  FACULTY_VICE_HEADMASTER = "FacultyViceHeadmaster",
  COLLEGE_HEADMASTER = "CollegeHeadmaster",
  COLLEGE_VICE_HEADMASTER = "CollegeViceHeadmaster",
}

export interface AppUser {
  id: string;
  name: string;
  familyName: string;
  email: string;
  password?: string; 
  role: UserRole;
  faculty?: string;
  department?: string; // New field for Department Chief
  academicYear?: 'first' | 'second' | 'third';
  dob?: string;
  pob?: string;
  registrationNumber?: string;
  rank?: string;
  specialization?: string;
  startupAffiliation?: string; 
  startupId?: string; 
  status: 'active' | 'pending_approval' | 'disabled';
  createdAt: string; 
  isMuted?: boolean;
}

export type ProjectType = 'classic' | 'startup';

export interface ChangeLogEntry {
  userId: string;
  timestamp: string; // ISO Date string
  changes: Record<string, { from: any; to: any }>;
}

export interface Startup {
  id: string;
  name: string;
  description: string;
  website?: string;
  photoUrls?: string[];
  status: 'pending_approval' | 'approved' | 'rejected';
  submittedAt: string; // ISO string, but from server might be Timestamp
  studentIds: string[];
  teacherIds: string[]; // "Responsible Profs"
  department: string;
  projectType: ProjectType;
  changeLog?: ChangeLogEntry[];
}

export type AttendanceStatus = 'checked_in' | 'checked_out';

export interface AttendanceRecord {
  id: string;
  userId: string;
  eventId: string;
  timestamp: string; // ISO string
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
    studentId: string;
    enterpriseId: string;
    studentName: string;
    enterpriseName: string;
    title: string;
    requestDetails: string;
    contractDetails?: string;
    price?: number;
    status: ContractStatus;
    createdAt: string;
    updatedAt: string;
    studentAgreedAt?: string;
    enterpriseAgreedAt?: string;
    studentPaymentConfirmedAt?: string;
    enterprisePaymentConfirmedAt?: string;
    rejectionReason?: string;
}

export type OfferType = 'request' | 'service';

export interface Offer {
    id: string;
    type: OfferType;
    title: string;
    description: string;
    price: number;
    authorId: string;
    authorName: string;
    authorRole: UserRole;
    authorFaculty?: string;
    authorAffiliation?: string;
    photoUrls?: string[];
    createdAt: any; // Can be string or Firestore Timestamp
}

export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  createdAt: string; // ISO string
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  href: string;
  isRead: boolean;
  timestamp: string; // ISO string
}

export type { ChatMessage, ChatRoom } from './chat';
export type { CertificateData, StudentInfo, SupervisorInfo } from './certificate';
export type { Invitation } from './invitations';
