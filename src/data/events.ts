
import type { Event } from '@/types/event';
import { collection, getDocs, doc, getDoc, setDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/config';

export const getEvents = async (): Promise<Event[]> => {
    const eventsCollectionRef = collection(firestore, 'events');
    const querySnapshot = await getDocs(eventsCollectionRef);
    const events: Event[] = [];
    querySnapshot.forEach((doc) => {
        events.push({ id: doc.id, ...doc.data() } as Event);
    });
    return events;
};

export const getEventById = async (id: string): Promise<Event | undefined> => {
    const docRef = doc(firestore, 'events', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Event : undefined;
};

export const saveEvents = async (updatedEvents: Event[]): Promise<void> => {
    // This is inefficient but implemented as requested.
    // In a real-world scenario, you'd use individual set/update/delete functions.
    for (const event of updatedEvents) {
        const eventRef = doc(firestore, 'events', event.id);
        await setDoc(eventRef, event, { merge: true });
    }

    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('eventsUpdated'));
    }
};
