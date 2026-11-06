import type { Invitation, InvitationStatus } from '@/types/invitations';
import { createDocument, listDocuments, updateDocument } from '@/lib/neon-client';

export async function getInvitations(): Promise<Invitation[]> {
  return listDocuments<Invitation>('invitations', { status: 'pending_admin_approval' });
}

export async function createInvitation(
  invitationData: Omit<Invitation, 'id' | 'createdAt' | 'updatedAt' | 'status'>
): Promise<Invitation> {
  return createDocument('invitations', {
    ...invitationData,
    status: 'pending_admin_approval',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }) as Promise<Invitation>;
}

export async function updateInvitationStatus(
  invitationId: string,
  status: InvitationStatus
): Promise<void> {
  await updateDocument('invitations', invitationId, {
    status,
    updatedAt: new Date().toISOString()
  });
}
