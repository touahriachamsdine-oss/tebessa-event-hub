
import type { UserRole } from ".";

export interface ChatMessage {
  id: string;
  roomId: string; // e.g., 'faculty_id-chat' or 'faculty_id-announcements'
  authorId: string; // user's email
  authorName: string;
  authorRole: UserRole;
  content: string;
  imageUrl?: string; // Optional field for image URL
  timestamp: string; // ISO date string
}

export interface ChatRoom {
  id: string; // The base ID, e.g., faculty name or 'admin_chat'
  name: string;
  description?: string;
}
