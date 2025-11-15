
import type { Invitation, InvitationStatus } from '@/types/invitations';
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc, query, where, getDocs } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export const getInvitations = async (): Promise<Invitation[]> => {
    const invitationsCollectionRef = collection(firestore, 'invitations');
    const q = query(invitationsCollectionRef, where('status', '==', 'pending_admin_approval'));
    const querySnapshot = await getDocs(q);
    const invitations: Invitation[] = [];
    querySnapshot.forEach((doc) => {
        invitations.push({ id: doc.id, ...doc.data() } as Invitation);
    });
    return invitations;
};

export const createInvitation = async (invitationData: Omit<Invitation, 'id' | 'createdAt' | 'updatedAt' | 'status'>): Promise<Invitation> => {
    const invitationsCollectionRef = collection(firestore, 'invitations');
    const newInvitation = {
        ...invitationData,
        status: 'pending_admin_approval' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };
    const docRef = await addDocumentNonBlocking(invitationsCollectionRef, newInvitation);
    return { ...newInvitation, id: docRef.id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
};

export const updateInvitationStatus = (invitationId: string, status: InvitationStatus): Promise<void> => {
    const invitationDocRef = doc(firestore, 'invitations', invitationId);
    return updateDocumentNonBlocking(invitationDocRef, { status, updatedAt: serverTimestamp() });
};

    