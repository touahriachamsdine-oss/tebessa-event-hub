
import type { Startup } from '@/types';
import { collection, getDocs, doc, getDoc, addDoc, updateDoc, serverTimestamp, query, where } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

type StartupCreationData = {
    name: string;
    description: string;
    website?: string;
    photoUrls?: { value: string }[];
    founderName: string;
    founderEmail: string;
};

export const getStartups = async (): Promise<Startup[]> => {
    const startupsCollectionRef = collection(firestore, 'startups');
    const querySnapshot = await getDocs(startupsCollectionRef);
    const startups: Startup[] = [];
    querySnapshot.forEach((doc) => {
        startups.push({ id: doc.id, ...doc.data() } as Startup);
    });
    return startups;
};

export const getStartupById = async (id: string): Promise<Startup | undefined> => {
    if (!id) return undefined;
    const docRef = doc(firestore, 'startups', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Startup : undefined;
};

export const getStartupByName = async (name: string): Promise<Startup | undefined> => {
    const startupsRef = collection(firestore, 'startups');
    const q = query(startupsRef, where("name", "==", name));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() } as Startup;
    }
    return undefined;
};

export const addStartup = async (startupData: StartupCreationData): Promise<Startup> => {
    const newStartup = {
        name: startupData.name,
        description: startupData.description,
        website: startupData.website || '',
        photoUrls: (startupData.photoUrls || []).map(p => p.value).filter(Boolean),
        status: 'pending_approval' as const,
        submittedAt: serverTimestamp(),
        studentIds: [startupData.founderEmail],
        teacherIds: [],
    };

    const docRef = await addDocumentNonBlocking(collection(firestore, 'startups'), newStartup);
    return { id: docRef.id, ...newStartup, submittedAt: new Date().toISOString() };
};

export const updateStartup = async (startupId: string, updatedDetails: Partial<Startup>): Promise<Startup> => {
    const startupRef = doc(firestore, 'startups', startupId);
    await updateDocumentNonBlocking(startupRef, updatedDetails);
    // Return the updated object by merging details
    const existing = await getStartupById(startupId);
    return { ...existing!, ...updatedDetails };
};
