
import type { UserRole } from ".";

export type InvitationStatus = 'pending_admin_approval' | 'pending_user_acceptance' | 'approved' | 'accepted' | 'rejected' | 'revoked';

export interface Invitation {
    id: string;
    startupId: string;
    startupName: string;
    invitedBy: string; // email of founder
    invitedEmail: string;
    roleToInvite: UserRole.STUDENT | UserRole.TEACHER;
    status: InvitationStatus;
    createdAt: string; // ISO string
    updatedAt: string; // ISO string
}

    