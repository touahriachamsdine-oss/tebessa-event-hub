import type { UserRole } from ".";

export interface ChatMessage {
  id: string;
  roomId: string; // e.g., faculty name or 'admin_chat'
  authorId: string; // user's email
  authorName: string;
  authorRole: UserRole;
  content: string;
  timestamp: string; // ISO date string
}

export interface ChatRoom {
  id: string;
  name: string;
  description?: string;
}
