
import type { Invitation, InvitationStatus } from '@/types/invitations';

const INVITATIONS_STORAGE_KEY = 'demoTeamInvitations';

const getInitialInvitations = (): Invitation[] => [];

export const getInvitations = (): Promise<Invitation[]> => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(JSON.parse(JSON.stringify(getInitialInvitations())));
      return;
    }
    try {
      const stored = localStorage.getItem(INVITATIONS_STORAGE_KEY);
      resolve(stored ? JSON.parse(stored) : [...getInitialInvitations()]);
    } catch (error) {
      console.error("Failed to parse invitations from localStorage:", error);
      resolve([...getInitialInvitations()]);
    }
  });
};

export const saveInvitations = (invitations: Invitation[]): void => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify(invitations));
        window.dispatchEvent(new CustomEvent('invitationsUpdated'));
    }
};

export const createInvitation = async (invitationData: Omit<Invitation, 'id' | 'createdAt' | 'updatedAt' | 'status'>): Promise<Invitation> => {
    const invitations = await getInvitations();
    const now = new Date().toISOString();
    const newInvitation: Invitation = {
        ...invitationData,
        id: String(Date.now()),
        status: 'pending_admin_approval',
        createdAt: now,
        updatedAt: now,
    };
    saveInvitations([...invitations, newInvitation]);
    return newInvitation;
};

export const updateInvitationStatus = async (invitationId: string, status: InvitationStatus): Promise<Invitation | undefined> => {
    const invitations = await getInvitations();
    const index = invitations.findIndex(inv => inv.id === invitationId);
    if (index === -1) return undefined;

    invitations[index].status = status;
    invitations[index].updatedAt = new Date().toISOString();
    saveInvitations(invitations);
    return invitations[index];
};
