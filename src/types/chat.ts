
import type { UserRole } from ".";

export interface ChatMessage {
  id: string;
  roomId: string; // e.g., 'faculty_id-chat' or 'faculty_id-announcements'
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  imageUrl?: string;
  timestamp: string; // ISO date string
}

export interface ChatRoom {
  id: string; // The base ID, e.g., faculty name or 'admin_chat'
  name: string;
  description?: string;
}
