
import type { Registration } from '@/types';
import { addNotification } from './notifications';
import type { Event } from '@/types/event';
import { collection, query, where, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { serverTimestamp } from 'firebase/firestore';

export const getRegistrations = async (): Promise<Registration[]> => {
    const querySnapshot = await getDocs(collection(firestore, "registrations"));
    const registrations: Registration[] = [];
    querySnapshot.forEach((doc) => {
        registrations.push({ id: doc.id, ...doc.data() } as Registration);
    });
    return registrations;
};

export const addRegistration = async (userId: string, event: Event): Promise<Registration | undefined> => {
    if (!userId) return undefined;
    
    const registrationsRef = collection(firestore, 'registrations');
    const q = query(registrationsRef, where("userId", "==", userId), where("eventId", "==", event.id));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        console.warn(`User ${userId} is already registered for event ${event.id}.`);
        return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as Registration;
    }

    const newRegistrationData = {
        userId,
        eventId: event.id,
        createdAt: serverTimestamp(),
    };

    const docRef = await addDocumentNonBlocking(registrationsRef, newRegistrationData);
    
    // Add a notification for the user
    addNotification(userId, `You have successfully registered for "${event.title}".`, `/events/${event.id}`);

    return { id: docRef.id, ...newRegistrationData, createdAt: new Date().toISOString() };
};

export const removeRegistration = async (userId: string, eventId: string): Promise<boolean> => {
    if (!userId) return false;
    
    const registrationsRef = collection(firestore, 'registrations');
    const q = query(registrationsRef, where("userId", "==", userId), where("eventId", "==", eventId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.warn(`No registration found for user ${userId} and event ${eventId}.`);
        return false;
    }
    
    const docToDelete = querySnapshot.docs[0];
    deleteDocumentNonBlocking(doc(firestore, 'registrations', docToDelete.id));

    return true;
};

export const isUserRegistered = async (userId: string | null | undefined, eventId: string): Promise<boolean> => {
    if (!userId) return false;
    const registrationsRef = collection(firestore, 'registrations');
    const q = query(registrationsRef, where("userId", "==", userId), where("eventId", "==", eventId));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
};

export const getRegistrationsForUser = async (userId: string): Promise<Registration[]> => {
    if (!userId) return [];
    const registrationsRef = collection(firestore, 'registrations');
    const q = query(registrationsRef, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    const registrations: Registration[] = [];
    querySnapshot.forEach((doc) => {
        registrations.push({ id: doc.id, ...doc.data() } as Registration);
    });
    return registrations;
}
